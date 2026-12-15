import os
import uuid
import shutil
import io
from typing import List, Optional, Dict, Any
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Query, Response, status
from fastapi.responses import FileResponse, StreamingResponse
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.config import settings
from app.models import Document, User, ActivityLog, AttendanceSheet
from app.schemas import (
    DocOut, DuplicateInfoOut, DuplicateCheckResponse, UpdateVerificationRequest, ReviewRequest, WorkshopFields, CheckItem,
    AttendanceSheetOut, UpdateAttendanceRequest, AccreditationSummaryOut, ReportSummaryActivity
)
from app.api.dependencies import get_current_user, require_admin
from app.services.ocr_service import extract_text_from_file
from app.services.gemini_service import analyze_workshop_report
from app.services.completeness_service import build_completeness_checklist
from app.services.export_service import generate_excel_report, generate_pdf_report
from app.services.duplicate_service import (
    compute_sha256, compute_bytes_sha256, find_duplicate_document, build_duplicate_info
)

router = APIRouter(tags=["documents"])

def to_doc_out(
    doc: Document,
    db: Optional[Session] = None,
    current_user: Optional[User] = None
) -> DocOut:
    dept = doc.department or (doc.uploader.dept if doc.uploader else "CSE")
    uploader_name = doc.uploader.name if doc.uploader else doc.uploaded_by
    
    dup_details: Optional[DuplicateInfoOut] = None
    if getattr(doc, "is_duplicate", False) and db:
        orig = None
        if doc.duplicate_of_id:
            orig = db.query(Document).filter(Document.id == doc.duplicate_of_id).first()
        if not orig and doc.file_hash:
            orig = (
                db.query(Document)
                .filter(Document.file_hash == doc.file_hash, Document.id != doc.id)
                .order_by(Document.uploaded_at.asc())
                .first()
            )
        if orig:
            dup_details = build_duplicate_info(orig, current_user)

    return DocOut(
        id=doc.id,
        fileName=doc.file_name,
        size=doc.size,
        uploadedBy=doc.uploaded_by,
        uploaderName=uploader_name,
        department=dept,
        uploadedAt=doc.uploaded_at.isoformat() if isinstance(doc.uploaded_at, datetime) else str(doc.uploaded_at),
        status=doc.status,
        approvedAt=doc.approved_at.isoformat() if doc.approved_at else None,
        category=doc.category,
        confidence=doc.confidence,
        fields=WorkshopFields(**doc.fields),
        summary=doc.summary or "",
        checklist=[CheckItem(**c) for c in doc.checklist],
        ocrText=doc.ocr_text or "",
        returnReason=doc.return_reason,
        fileHash=getattr(doc, "file_hash", None),
        isDuplicate=getattr(doc, "is_duplicate", False),
        duplicateOf=dup_details
    )

# 1. List Documents
@router.get("/documents", response_model=List[DocOut])
def list_documents(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = db.query(Document)
    if current_user.role == "STAFF":
        query = query.filter(Document.uploaded_by == current_user.id)
    docs = query.order_by(Document.uploaded_at.desc()).all()
    return [to_doc_out(d, db, current_user) for d in docs]

# 2. Get Single Document Details
@router.get("/documents/{doc_id}", response_model=DocOut)
def get_document(
    doc_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    doc = db.query(Document).filter(Document.id == doc_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    if current_user.role == "STAFF" and doc.uploaded_by != current_user.id:
        raise HTTPException(status_code=403, detail="Forbidden")
    return to_doc_out(doc, db, current_user)

# 3. Stream / Preview Original File (Feature 1: Admin & Owner Document Preview)
@router.get("/documents/{doc_id}/file")
def get_document_file(
    doc_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    doc = db.query(Document).filter(Document.id == doc_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    if current_user.role == "STAFF" and doc.uploaded_by != current_user.id:
        raise HTTPException(status_code=403, detail="Forbidden: You cannot access other staff members' documents.")

    file_path = doc.file_path
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="Original document file missing on disk")

    ext = os.path.splitext(doc.file_name)[1].lower()
    media_types = {
        ".pdf": "application/pdf",
        ".png": "image/png",
        ".jpg": "image/jpeg",
        ".jpeg": "image/jpeg",
        ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    }
    media_type = media_types.get(ext, "application/octet-stream")

    return FileResponse(
        path=file_path,
        media_type=media_type,
        filename=doc.file_name
    )

# 3b. Pre-upload Duplicate Check
@router.post("/documents/check-duplicate", response_model=DuplicateCheckResponse)
async def check_duplicate_document(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    contents = await file.read()
    file_hash = compute_bytes_sha256(contents)
    await file.seek(0)

    orig = find_duplicate_document(db, file_hash)
    if orig:
        dup_info = build_duplicate_info(orig, current_user)
        return DuplicateCheckResponse(
            isDuplicate=True,
            fileHash=file_hash,
            message="This document has already been uploaded.",
            duplicateDetails=dup_info
        )
    return DuplicateCheckResponse(
        isDuplicate=False,
        fileHash=file_hash,
        message="Document is unique.",
        duplicateDetails=None
    )

# 4. Upload & Process Document
@router.post("/documents/upload")
async def upload_document(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in [".pdf", ".docx", ".jpg", ".jpeg", ".png"]:
        raise HTTPException(status_code=400, detail="Unsupported file format")

    doc_id = f"d_{uuid.uuid4().hex[:10]}"
    unique_name = f"{doc_id}_{file.filename}"
    saved_path = settings.STORAGE_DIR / unique_name

    with open(saved_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    file_size = os.path.getsize(saved_path)
    file_hash = compute_sha256(str(saved_path))

    # Detect duplicates using SHA-256 hash lookup in database
    existing_duplicate = find_duplicate_document(db, file_hash)
    is_duplicate = existing_duplicate is not None
    duplicate_of_id = existing_duplicate.id if existing_duplicate else None

    # OCR / Text extraction
    extracted_text, has_images, confidence = extract_text_from_file(str(saved_path), file.filename)

    # Gemini analysis
    analysis = analyze_workshop_report(extracted_text, has_images)

    fields_data = {
        "title": analysis.get("title", file.filename.rsplit(".", 1)[0]),
        "date": analysis.get("date", ""),
        "venue": analysis.get("venue", ""),
        "resourcePerson": analysis.get("resourcePerson", ""),
        "participants": str(analysis.get("participants", "")),
        "objectives": analysis.get("objectives", "")
    }

    checklist = build_completeness_checklist(analysis)

    new_doc = Document(
        id=doc_id,
        file_name=file.filename,
        file_path=str(saved_path),
        file_hash=file_hash,
        is_duplicate=is_duplicate,
        duplicate_of_id=duplicate_of_id,
        size=file_size,
        uploaded_by=current_user.id,
        department=current_user.dept or "CSE",
        status="Needs Attention",
        category="Workshop Report",
        confidence=confidence,
        fields=fields_data,
        summary=analysis.get("summary", ""),
        checklist=checklist,
        ocr_text=extracted_text
    )

    db.add(new_doc)
    log_msg = f"{current_user.name} ({current_user.dept}) uploaded {file.filename}"
    if is_duplicate:
        log_msg += f" (Duplicate of {existing_duplicate.file_name})"
    db.add(ActivityLog(user_id=current_user.id, text=log_msg))
    db.commit()

    return {
        "id": doc_id,
        "status": "Needs Attention",
        "fileHash": file_hash,
        "isDuplicate": is_duplicate,
        "duplicateOfId": duplicate_of_id
    }

# 4b. Upload & Replace Document (Feature: Correction & Re-upload Workflow)
@router.post("/documents/{doc_id}/replace", response_model=DocOut)
async def replace_document(
    doc_id: str,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    doc = db.query(Document).filter(Document.id == doc_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    if current_user.role == "STAFF" and doc.uploaded_by != current_user.id:
        raise HTTPException(status_code=403, detail="Forbidden: You cannot replace another staff member's document.")

    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in [".pdf", ".docx", ".jpg", ".jpeg", ".png"]:
        raise HTTPException(status_code=400, detail="Unsupported file format")

    suffix = uuid.uuid4().hex[:6]
    unique_name = f"{doc_id}_{suffix}_{file.filename}"
    saved_path = settings.STORAGE_DIR / unique_name

    with open(saved_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    file_size = os.path.getsize(saved_path)
    file_hash = compute_sha256(str(saved_path))

    # Re-evaluate duplicate status for replacement file (excluding current document)
    existing_duplicate = find_duplicate_document(db, file_hash, exclude_doc_id=doc.id)

    # Re-run OCR / Text extraction on the replacement file
    extracted_text, has_images, confidence = extract_text_from_file(str(saved_path), file.filename)

    # Re-run Gemini / heuristic analysis on the replacement file
    analysis = analyze_workshop_report(extracted_text, has_images)

    existing_fields = doc.fields or {}
    fields_data = {
        "title": analysis.get("title") or existing_fields.get("title") or file.filename.rsplit(".", 1)[0],
        "date": analysis.get("date") or existing_fields.get("date", ""),
        "venue": analysis.get("venue") or existing_fields.get("venue", ""),
        "resourcePerson": analysis.get("resourcePerson") or existing_fields.get("resourcePerson", ""),
        "participants": str(analysis.get("participants") or existing_fields.get("participants", "")),
        "objectives": analysis.get("objectives") or existing_fields.get("objectives", "")
    }

    # Rebuild completeness checklist based on new document contents
    new_checklist = build_completeness_checklist(analysis)

    # Update existing document record without creating duplicate
    doc.file_name = file.filename
    doc.file_path = str(saved_path)
    doc.file_hash = file_hash
    doc.is_duplicate = existing_duplicate is not None
    doc.duplicate_of_id = existing_duplicate.id if existing_duplicate else None
    doc.size = file_size
    doc.confidence = confidence
    doc.ocr_text = extracted_text
    doc.fields = fields_data
    doc.summary = analysis.get("summary", "") or doc.summary
    doc.checklist = new_checklist
    doc.status = "Needs Attention"

    log_msg = f"{current_user.name} uploaded revised document {file.filename} for \"{doc.fields.get('title', doc.file_name)}\""
    if doc.is_duplicate:
        log_msg += f" (Duplicate of {existing_duplicate.file_name})"
    db.add(ActivityLog(user_id=current_user.id, text=log_msg))
    db.commit()
    db.refresh(doc)

    return to_doc_out(doc, db, current_user)

# 5. Save Corrections (Staff)
@router.patch("/documents/{doc_id}/verification", response_model=DocOut)
def save_verification(
    doc_id: str,
    req: UpdateVerificationRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    doc = db.query(Document).filter(Document.id == doc_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    if current_user.role == "STAFF" and doc.uploaded_by != current_user.id:
        raise HTTPException(status_code=403, detail="Forbidden")

    doc.fields = req.fields.dict()
    doc.checklist = [c.dict() for c in req.checklist]
    if req.category:
        doc.category = req.category

    db.add(ActivityLog(user_id=current_user.id, text=f"{current_user.name} saved corrections on {doc.fields.get('title', doc.file_name)}"))
    db.commit()
    db.refresh(doc)
    return to_doc_out(doc, db, current_user)

# 6. Submit Document for Admin Review (Staff)
@router.post("/documents/{doc_id}/submit", response_model=DocOut)
def submit_document(
    doc_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    doc = db.query(Document).filter(Document.id == doc_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    if current_user.role == "STAFF" and doc.uploaded_by != current_user.id:
        raise HTTPException(status_code=403, detail="Forbidden")

    doc.status = "Pending Admin Review"
    doc.return_reason = None

    db.add(ActivityLog(user_id=current_user.id, text=f"{current_user.name} submitted \"{doc.fields.get('title', doc.file_name)}\" for review"))
    db.commit()
    db.refresh(doc)
    return to_doc_out(doc, db, current_user)

# 7. Review Document (Admin: Approve / Return)
@router.post("/admin/documents/{doc_id}/review", response_model=DocOut)
def review_document(
    doc_id: str,
    req: ReviewRequest,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    doc = db.query(Document).filter(Document.id == doc_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    if req.approve:
        doc.status = "Verified"
        doc.approved_at = datetime.utcnow()
        doc.return_reason = None
        action = "approved"
    else:
        doc.status = "Returned for Correction"
        doc.approved_at = None
        doc.return_reason = req.reason or "Requires corrections"
        action = "returned"

    db.add(ActivityLog(user_id=admin.id, text=f"Admin {action} \"{doc.fields.get('title', doc.file_name)}\""))
    db.commit()
    db.refresh(doc)
    return to_doc_out(doc, db, admin)


# =========================================================================
# FEATURE 2: CONSOLIDATED ACCREDITATION REPORT EXPORTS (APPROVED ONLY)
# =========================================================================

def get_filtered_approved_activities(
    db: Session,
    dept: Optional[str] = None,
    category: Optional[str] = None,
    from_date: Optional[str] = None,
    to_date: Optional[str] = None
) -> Dict[str, Any]:
    # EXCLUDE pending, draft, returned. ONLY status == 'Verified'
    query = db.query(Document).filter(Document.status == "Verified")

    if dept and dept != "All" and dept != "All Departments":
        query = query.filter(Document.department == dept)

    if category and category != "All" and category != "All Categories":
        query = query.filter(Document.category == category)

    raw_docs = query.order_by(Document.uploaded_at.desc()).all()

    # Deduplication check: (title, date, department)
    seen_activities = set()
    activities = []
    dept_counts = {}
    cat_counts = {}

    for d in raw_docs:
        title = d.fields.get("title", d.file_name).strip()
        date_str = d.fields.get("date", "").strip()
        dept_name = d.department or (d.uploader.dept if d.uploader else "CSE")
        cat_name = d.category or "Workshop Report"

        dedup_key = f"{title.lower()}_{date_str.lower()}_{dept_name.lower()}"
        if dedup_key in seen_activities:
            continue
        seen_activities.add(dedup_key)

        # Evidence references
        ev_refs = []
        if d.checklist:
            for item in d.checklist:
                if item.get("key") in ["photos", "signature"] and (item.get("state") == "Present" or item.get("verified")):
                    ev_refs.append(item.get("label", ""))
        evidence_str = ", ".join(ev_refs) if ev_refs else "Standard Event Report File"

        act_obj = {
            "id": d.id,
            "category": cat_name,
            "title": title,
            "date": date_str or d.uploaded_at.strftime("%Y-%m-%d"),
            "department": dept_name,
            "uploaderName": d.uploader.name if d.uploader else d.uploaded_by,
            "participants": str(d.fields.get("participants", "") or "N/A"),
            "venue": d.fields.get("venue", "Campus"),
            "resourcePerson": d.fields.get("resourcePerson", "Expert Faculty"),
            "approvedAt": d.approved_at.isoformat() if d.approved_at else str(d.updated_at),
            "supportingEvidence": evidence_str
        }
        activities.append(act_obj)

        dept_counts[dept_name] = dept_counts.get(dept_name, 0) + 1
        cat_counts[cat_name] = cat_counts.get(cat_name, 0) + 1

    stats = {
        "totalApprovedActivities": len(activities),
        "totalApprovedSubmissions": len(raw_docs),
        "departmentBreakdown": dept_counts,
        "categoryBreakdown": cat_counts
    }

    return {"stats": stats, "activities": activities}


@router.get("/admin/reports/summary", response_model=AccreditationSummaryOut)
def get_accreditation_summary(
    dept: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    from_date: Optional[str] = Query(None),
    to_date: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    data = get_filtered_approved_activities(db, dept, category, from_date, to_date)
    return AccreditationSummaryOut(
        totalApprovedActivities=data["stats"]["totalApprovedActivities"],
        totalApprovedSubmissions=data["stats"]["totalApprovedSubmissions"],
        departmentBreakdown=data["stats"]["departmentBreakdown"],
        categoryBreakdown=data["stats"]["categoryBreakdown"],
        activities=[ReportSummaryActivity(**a) for a in data["activities"]]
    )


@router.get("/admin/reports/export/excel")
def export_accreditation_excel(
    dept: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    from_date: Optional[str] = Query(None),
    to_date: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    filters = {"dept": dept or "All", "category": category or "All", "from_date": from_date or "All Time", "to_date": to_date or "Present"}
    data = get_filtered_approved_activities(db, dept, category, from_date, to_date)
    excel_bytes = generate_excel_report(data["activities"], data["stats"], filters)
    
    timestamp = datetime.now().strftime("%Y%m%d_%H%M")
    filename = f"VVCE_Accreditation_Report_{timestamp}.xlsx"
    
    return Response(
        content=excel_bytes,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'}
    )


@router.get("/admin/reports/export/pdf")
def export_accreditation_pdf(
    dept: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    from_date: Optional[str] = Query(None),
    to_date: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    filters = {"dept": dept or "All", "category": category or "All", "from_date": from_date or "All Time", "to_date": to_date or "Present"}
    data = get_filtered_approved_activities(db, dept, category, from_date, to_date)
    pdf_bytes = generate_pdf_report(data["activities"], data["stats"], filters)
    
    timestamp = datetime.now().strftime("%Y%m%d_%H%M")
    filename = f"VVCE_Accreditation_Report_{timestamp}.pdf"
    
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'}
    )
