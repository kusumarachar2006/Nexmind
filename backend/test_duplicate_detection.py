import os
import sys
import io
import hashlib
from datetime import datetime

# Set up path to import backend app
sys.path.insert(0, os.path.abspath(os.path.dirname(__file__)))

from fastapi.testclient import TestClient
from app.main import app
from app.core.database import SessionLocal
from app.models import Document, User, ActivityLog
from app.core.security import create_access_token
from app.services.duplicate_service import compute_bytes_sha256, compute_sha256

def run_tests():
    client = TestClient(app)
    db = SessionLocal()
    
    print("\n=======================================================")
    print("  ACCREDIFY AI: DUPLICATE EVIDENCE DETECTION TEST SUITE")
    print("=======================================================\n")
    
    # 1. Fetch or create test users (Admin and Staff)
    admin_user = db.query(User).filter(User.role == "ADMIN").first()
    assert admin_user is not None, "Admin user must exist in MySQL DB"
    
    staff_cse = db.query(User).filter(User.role == "STAFF", (User.dept == "CSE") | (User.dept == "Computer Science")).first()
    assert staff_cse is not None, "Staff user from CSE/Computer Science must exist in MySQL DB"
    
    staff_ece = db.query(User).filter(User.role == "STAFF", User.dept == "ECE").first()
    assert staff_ece is not None, "Staff user from ECE must exist in MySQL DB"
        
    admin_token = create_access_token(admin_user.id, admin_user.role)
    staff_cse_token = create_access_token(staff_cse.id, staff_cse.role)
    staff_ece_token = create_access_token(staff_ece.id, staff_ece.role)
    
    admin_headers = {"Authorization": f"Bearer {admin_token}"}
    staff_cse_headers = {"Authorization": f"Bearer {staff_cse_token}"}
    staff_ece_headers = {"Authorization": f"Bearer {staff_ece_token}"}
    
    print(f"✓ Test actors initialized:")
    print(f"  - Admin: {admin_user.email} (Role: {admin_user.role})")
    print(f"  - Staff CSE: {staff_cse.email} (Dept: {staff_cse.dept})")
    print(f"  - Staff ECE: {staff_ece.email} (Dept: {staff_ece.dept})\n")
    
    # Generate test document contents
    unique_content_1 = b"%PDF-1.4 Workshop on Machine Learning & Edge AI at VVCE Mysore. Date: 12-Nov-2026. Participants: 45. Resource Person: Dr. Anand."
    hash_1 = hashlib.sha256(unique_content_1).hexdigest()
    
    unique_content_2 = b"%PDF-1.4 National Seminar on Cyber Security & Cloud at VVCE Mysore. Date: 18-Nov-2026. Participants: 60."
    hash_2 = hashlib.sha256(unique_content_2).hexdigest()

    # ---------------------------------------------------------
    # TEST CASE 1: SHA-256 Hashing Computation Verification
    # ---------------------------------------------------------
    print("--- [TEST 1] Backend SHA-256 Hashing ---")
    calc_hash = compute_bytes_sha256(unique_content_1)
    assert calc_hash == hash_1, "compute_bytes_sha256 mismatch"
    print(f"✓ SHA-256 calculated correctly: {calc_hash[:16]}...")

    # ---------------------------------------------------------
    # TEST CASE 2: Pre-upload Duplicate Check API (Unique file)
    # ---------------------------------------------------------
    print("\n--- [TEST 2] Pre-upload Duplicate Check (Unique File) ---")
    res = client.post(
        "/api/v1/documents/check-duplicate",
        files={"file": ("workshop_ai.pdf", io.BytesIO(unique_content_1), "application/pdf")},
        headers=staff_cse_headers
    )
    assert res.status_code == 200, f"Check-duplicate returned {res.status_code}: {res.text}"
    data = res.json()
    assert data["isDuplicate"] is False, "Unique file should not be flagged as duplicate"
    assert data["fileHash"] == hash_1
    assert data["duplicateDetails"] is None
    print(f"✓ Unique file check passed: isDuplicate=False, message='{data['message']}'")

    # ---------------------------------------------------------
    # TEST CASE 3: Initial Upload of Original Document
    # ---------------------------------------------------------
    print("\n--- [TEST 3] Upload Original Document by Staff CSE ---")
    res = client.post(
        "/api/v1/documents/upload",
        files={"file": ("workshop_ai.pdf", io.BytesIO(unique_content_1), "application/pdf")},
        headers=staff_cse_headers
    )
    assert res.status_code == 200, f"Upload failed: {res.text}"
    upload_data = res.json()
    doc_1_id = upload_data["id"]
    assert upload_data["isDuplicate"] is False
    assert upload_data["fileHash"] == hash_1
    print(f"✓ Original document created with ID: {doc_1_id}")
    print(f"  file_hash: {upload_data['fileHash'][:16]}..., is_duplicate: {upload_data['isDuplicate']}")

    # ---------------------------------------------------------
    # TEST CASE 4: Pre-upload Duplicate Check (Identical File)
    # ---------------------------------------------------------
    print("\n--- [TEST 4] Pre-upload Duplicate Check (Identical File Detection) ---")
    res = client.post(
        "/api/v1/documents/check-duplicate",
        files={"file": ("workshop_ai.pdf", io.BytesIO(unique_content_1), "application/pdf")},
        headers=staff_cse_headers
    )
    assert res.status_code == 200
    data = res.json()
    assert data["isDuplicate"] is True, "Identical file must be flagged as duplicate"
    assert data["duplicateDetails"] is not None
    assert data["duplicateDetails"]["originalDocId"] == doc_1_id
    assert data["duplicateDetails"]["originalFileName"] == "workshop_ai.pdf"
    assert data["duplicateDetails"]["canAccess"] is True
    print(f"✓ Duplicate successfully detected in pre-upload check!")
    print(f"  Warning message: '{data['message']}'")
    print(f"  Original doc: {data['duplicateDetails']['originalFileName']} (ID: {data['duplicateDetails']['originalDocId']})")

    # ---------------------------------------------------------
    # TEST CASE 5: Duplicate Detection with Renamed File
    # (Same file contents, completely different file name)
    # ---------------------------------------------------------
    print("\n--- [TEST 5] Duplicate Detection with Renamed File ---")
    res = client.post(
        "/api/v1/documents/check-duplicate",
        files={"file": ("completely_different_name_copy.pdf", io.BytesIO(unique_content_1), "application/pdf")},
        headers=staff_cse_headers
    )
    assert res.status_code == 200
    data = res.json()
    assert data["isDuplicate"] is True, "Renamed file with identical bytes must be flagged as duplicate"
    assert data["duplicateDetails"]["originalDocId"] == doc_1_id
    print(f"✓ Renamed duplicate detected by SHA-256! (Detected matching {data['duplicateDetails']['originalDocId']})")

    # ---------------------------------------------------------
    # TEST CASE 6: Upload of Duplicate Document
    # ---------------------------------------------------------
    print("\n--- [TEST 6] Upload of Duplicate Document & DB State ---")
    res = client.post(
        "/api/v1/documents/upload",
        files={"file": ("workshop_ai_dup.pdf", io.BytesIO(unique_content_1), "application/pdf")},
        headers=staff_cse_headers
    )
    assert res.status_code == 200
    upload_dup_data = res.json()
    doc_dup_id = upload_dup_data["id"]
    assert upload_dup_data["isDuplicate"] is True
    assert upload_dup_data["duplicateOfId"] == doc_1_id
    print(f"✓ Duplicate upload recorded with ID: {doc_dup_id}")
    print(f"  isDuplicate: {upload_dup_data['isDuplicate']}, duplicateOfId: {upload_dup_data['duplicateOfId']}")

    # ---------------------------------------------------------
    # TEST CASE 7: RBAC Protection & Cross-Department Sanitization
    # ---------------------------------------------------------
    print("\n--- [TEST 7] RBAC & Cross-Department Duplicate Information ---")
    # Staff from ECE checks duplicate of CSE document
    res = client.post(
        "/api/v1/documents/check-duplicate",
        files={"file": ("cross_dept_file.pdf", io.BytesIO(unique_content_1), "application/pdf")},
        headers=staff_ece_headers
    )
    assert res.status_code == 200
    data = res.json()
    assert data["isDuplicate"] is True
    assert data["duplicateDetails"]["canAccess"] is False, "Staff must NOT have access to another dept's private document"
    assert data["duplicateDetails"]["uploaderName"] == "Another Staff Member", "Staff name must be sanitized"
    print(f"✓ Staff ECE check: canAccess={data['duplicateDetails']['canAccess']}, uploaderName='{data['duplicateDetails']['uploaderName']}' (Sanitized)")

    # Admin checks the same document
    res_admin = client.post(
        "/api/v1/documents/check-duplicate",
        files={"file": ("admin_check.pdf", io.BytesIO(unique_content_1), "application/pdf")},
        headers=admin_headers
    )
    assert res_admin.status_code == 200
    data_admin = res_admin.json()
    assert data_admin["isDuplicate"] is True
    assert data_admin["duplicateDetails"]["canAccess"] is True, "Admin MUST have access to all documents"
    assert data_admin["duplicateDetails"]["uploaderName"] == staff_cse.name
    print(f"✓ Admin check: canAccess={data_admin['duplicateDetails']['canAccess']}, uploaderName='{data_admin['duplicateDetails']['uploaderName']}' (Full Access)")

    # ---------------------------------------------------------
    # TEST CASE 8: Document Details API (DocOut duplicateOf info)
    # ---------------------------------------------------------
    print("\n--- [TEST 8] GET /documents/{id} Response Schema ---")
    res = client.get(f"/api/v1/documents/{doc_dup_id}", headers=staff_cse_headers)
    assert res.status_code == 200
    doc_out = res.json()
    assert doc_out["isDuplicate"] is True
    assert doc_out["fileHash"] == hash_1
    assert doc_out["duplicateOf"] is not None
    assert doc_out["duplicateOf"]["originalDocId"] == doc_1_id
    assert doc_out["duplicateOf"]["originalFileName"] == "workshop_ai.pdf"
    print(f"✓ GET /documents/{doc_dup_id} returned populated duplicateOf details successfully")

    # ---------------------------------------------------------
    # TEST CASE 9: Replace / Correction Workflow Duplicate Re-evaluation
    # ---------------------------------------------------------
    print("\n--- [TEST 9] Replace Document Workflow (Re-evaluating Duplicate Status) ---")
    # Replace duplicate document with a new unique file content (content_2)
    res = client.post(
        f"/api/v1/documents/{doc_dup_id}/replace",
        files={"file": ("seminar_corrected.pdf", io.BytesIO(unique_content_2), "application/pdf")},
        headers=staff_cse_headers
    )
    assert res.status_code == 200
    replaced_out = res.json()
    assert replaced_out["isDuplicate"] is False, "After replacing with unique content, isDuplicate should become False"
    assert replaced_out["fileHash"] == hash_2
    assert replaced_out["duplicateOf"] is None
    print(f"✓ Document replacement with unique file cleared duplicate status: isDuplicate={replaced_out['isDuplicate']}")

    # Now replace doc_dup_id back with content_1 (which matches doc_1_id)
    res_revert = client.post(
        f"/api/v1/documents/{doc_dup_id}/replace",
        files={"file": ("workshop_reverted.pdf", io.BytesIO(unique_content_1), "application/pdf")},
        headers=staff_cse_headers
    )
    assert res_revert.status_code == 200
    revert_out = res_revert.json()
    assert revert_out["isDuplicate"] is True, "Replacing with duplicate content must restore isDuplicate=True"
    assert revert_out["duplicateOf"]["originalDocId"] == doc_1_id
    print(f"✓ Document replacement with existing file re-flagged duplicate: isDuplicate={revert_out['isDuplicate']}, duplicateOfId={revert_out['duplicateOf']['originalDocId']}")

    # ---------------------------------------------------------
    # Cleanup test documents from DB and storage
    # ---------------------------------------------------------
    db.query(Document).filter(Document.id.in_([doc_1_id, doc_dup_id])).delete(synchronize_session=False)
    db.query(ActivityLog).filter(ActivityLog.text.contains("workshop_ai")).delete(synchronize_session=False)
    db.commit()
    db.close()
    
    print("\n=======================================================")
    print("  ALL 9 DUPLICATE EVIDENCE DETECTION TESTS PASSED (100%)")
    print("=======================================================\n")

if __name__ == "__main__":
    run_tests()
