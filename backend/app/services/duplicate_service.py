import hashlib
from typing import Optional
from datetime import datetime
from sqlalchemy.orm import Session
from app.models import Document, User
from app.schemas import DuplicateInfoOut

def compute_sha256(file_path: str) -> str:
    """Compute the SHA-256 hash of a file on disk in chunks."""
    sha256_hash = hashlib.sha256()
    with open(file_path, "rb") as f:
        for byte_block in iter(lambda: f.read(65536), b""):
            sha256_hash.update(byte_block)
    return sha256_hash.hexdigest()

def compute_bytes_sha256(data: bytes) -> str:
    """Compute the SHA-256 hash of in-memory bytes."""
    return hashlib.sha256(data).hexdigest()

def find_duplicate_document(
    db: Session,
    file_hash: str,
    exclude_doc_id: Optional[str] = None
) -> Optional[Document]:
    """
    Search database for an existing document with the identical SHA-256 hash.
    Returns the earliest uploaded matching document (the original).
    """
    if not file_hash:
        return None
        
    query = db.query(Document).filter(Document.file_hash == file_hash)
    if exclude_doc_id:
        query = query.filter(Document.id != exclude_doc_id)
        
    return query.order_by(Document.uploaded_at.asc()).first()

def build_duplicate_info(
    original_doc: Document,
    current_user: Optional[User] = None
) -> DuplicateInfoOut:
    """
    Build a sanitized DuplicateInfoOut schema respecting Role-Based Access Control (RBAC).
    Admin and the original uploader see full metadata and direct links.
    Staff uploading duplicates of others' documents see sanitized institutional notice.
    """
    same_uploader = False
    can_access = False
    
    if current_user:
        same_uploader = (original_doc.uploaded_by == current_user.id)
        can_access = (current_user.role == "ADMIN" or same_uploader)
    else:
        can_access = True
        same_uploader = True

    uploaded_at_str = (
        original_doc.uploaded_at.isoformat()
        if isinstance(original_doc.uploaded_at, datetime)
        else str(original_doc.uploaded_at)
    )

    if can_access:
        title = ""
        if original_doc.fields and isinstance(original_doc.fields, dict):
            title = original_doc.fields.get("title", "")
        if not title:
            title = original_doc.file_name

        uploader_name = original_doc.uploader.name if original_doc.uploader else original_doc.uploaded_by
        dept = original_doc.department or (original_doc.uploader.dept if original_doc.uploader else "Institutional")

        return DuplicateInfoOut(
            originalDocId=original_doc.id,
            originalFileName=original_doc.file_name,
            originalTitle=title,
            uploadedAt=uploaded_at_str,
            status=original_doc.status,
            department=dept,
            uploaderName=uploader_name,
            sameUploader=same_uploader,
            canAccess=True
        )
    else:
        # Sanitized cross-user / cross-department response
        dept = original_doc.department or "Institutional Record"
        return DuplicateInfoOut(
            originalDocId=original_doc.id,
            originalFileName=original_doc.file_name,
            originalTitle="Institutional Record (Submitted by Staff)",
            uploadedAt=uploaded_at_str,
            status=original_doc.status,
            department=dept,
            uploaderName="Another Staff Member",
            sameUploader=False,
            canAccess=False
        )
