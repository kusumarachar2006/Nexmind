# Accredify AI

> **AI-Powered Institutional Workshop Document Verification Platform**  
> Developed for **Vidyavardhaka College of Engineering (VVCE), Mysuru**  
> *Accreditation Compliance, Human-in-the-Loop Document Verification & Duplicate Evidence Detection*

---

## 📌 Executive Summary

Educational institutions conduct numerous workshops, faculty development programs (FDP), seminars, and guest lectures across multiple academic departments each semester. Post-event documentation is critical for accreditation bodies (**NBA, NAAC, and internal IQAC audits**). However, collecting, parsing, auditing, and verifying physical and digital reports is often tedious, error-prone, and prone to duplicate or conflicting submissions.

**Accredify AI** automates document parsing and completeness auditing while keeping institutional staff and administration in full control:
- **Multi-Department & Multi-Category Support:** Handles Workshop, Seminar, Guest Lecture, and FDP reports from Computer Science (CSE), Electronics (ECE), Information Science (ISE), Mechanical, Civil, and other departments.
- **Duplicate Evidence Detection:** Automatic SHA-256 digital fingerprinting detects identical documents across submissions (even if files are renamed), warning staff before upload and informing admins during review.
- **Correction & Re-upload Workflow:** Allows staff to upload revised documents, re-run OCR extraction, and refresh completeness checklists on existing submissions without creating duplicate records.
- **Human-in-the-Loop Philosophy:** AI suggestions are treated as draft facts requiring explicit human sign-off; submissions are locked until all completeness flags are resolved.
- **Strict Role-Based Access Control (RBAC):**
  - **Staff:** Restricted to official institutional email (`@vvce.ac.in`), uploads reports, corrects extracted data, re-uploads evidence, and manages only their own submissions.
  - **Admin:** Manages staff accounts, inspects submissions across all departments, previews original files, approves or returns with reasons, and downloads consolidated accreditation reports (PDF & Excel).

---

## 🚀 Key Features

### 1. Duplicate Evidence Detection (SHA-256)
- **Backend Hashing:** Every uploaded or replaced document is hashed using cryptographic SHA-256 directly on the backend.
- **Renamed File Detection:** Compares content hashes rather than just file names. A duplicate file renamed `final_report_v2.pdf` is immediately identified if its bytes match an existing upload.
- **Pre-Upload Staff Alert:** The staff interface runs an instant pre-upload check when a file is selected or dropped, displaying:
  - *"This document has already been uploaded."*
  - Original document file name, upload date, status, and department.
  - One-click navigation to inspect the existing submission.
  - Explicit confirmation check before duplicate upload is permitted, preventing accidental duplicate records.
- **Admin Review Warning:** Duplicate warning banner with original submission links and SHA-256 hash displayed in the admin review screen. Admins retain full authority to approve or return based on institutional context (no premature auto-rejection).
- **Privacy & RBAC Sanitization:** If a duplicate belongs to another department or staff member, sensitive metadata and direct file links are sanitized to prevent unauthorized data leakage.

### 2. Document Correction & Re-upload Workflow
- When a completeness checklist item is marked `Missing` (e.g., missing signature, missing attendance sheet), staff can update the original document externally and upload the revised file using the **Upload / Replace Document** action.
- Automatically re-runs OCR extraction, updates extracted fields, and refreshes the completeness checklist on the existing record without generating duplicate database entries.
- If an Admin returns a submission with a remark, the remark is prominently displayed on the staff dashboard, enabling one-click correction and re-submission.

### 3. Admin Document View & Original File Preview
- Admin dashboard provides full visibility into institutional submissions across all departments.
- Integrated **Preview Original File** action to view original PDF, DOCX, and image files directly in the browser.
- Side-by-side inspection of original file text, AI-extracted structured information, linked supporting evidence (attendance sheets, photographs, certificates), and completeness checklists.

### 4. Consolidated Accreditation Report Downloads (PDF & Excel)
- Generates official institutional accreditation reports compiled **strictly from Admin-approved submissions**.
- Multi-dimensional filters by Department, Document Category, and Date Range.
- **Excel Export (`.xlsx`):** Formatted workbook with institutional header, summary statistics, department-wise breakdowns, and detailed activity rows.
- **PDF Export (`.pdf`):** Formal report ready for IQAC, NBA, and NAAC review committees.

### 5. Multi-Format Document Ingestion & AI Engine
- Ingests PDF, DOCX, JPG, and PNG files up to 10 MB.
- High-fidelity text extraction using **PyMuPDF (`fitz`)**, **`python-docx`**, and **Pillow / PyTesseract**.
- 8-point completeness audit via Google Gemini API:
  1. Workshop / Activity Title
  2. Date of Event
  3. Venue / Location
  4. Resource Person / Trainer
  5. Participant Count
  6. Objectives & Outcomes
  7. Photographs / Supporting Evidence
  8. Authorized Signatures / Signoff

---

## 🛠️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS, Lucide Icons, Recharts |
| **Backend API** | Python 3.9+, FastAPI, Pydantic v2, Uvicorn, Python-Multipart |
| **Database** | MySQL (SQLAlchemy 2.0 ORM & PyMySQL driver) |
| **Hashing & Integrity** | Python `hashlib` (SHA-256 backend digital fingerprinting) |
| **OCR & Extraction**| PyMuPDF (`fitz`), python-docx, Pillow, PyTesseract |
| **AI Intelligence** | Google Gemini API (`gemini-2.5-flash`) with structured extraction |
| **Export Engines** | ReportLab (PDF generation), OpenPyXL (Excel generation) |
| **Security** | JWT (JSON Web Tokens), Passlib / Bcrypt password hashing, institutional domain gating |

---

## 📂 Project Architecture

```text
nexmind/
├── README.md                          # Project Documentation
├── test_samples/                      # Ready-to-use sample workshop reports
│   ├── 1_Complete_AI_Workshop_Report.pdf
│   ├── 2_Incomplete_Cybersecurity_Workshop.pdf
│   ├── 3_Cloud_Computing_Workshop.docx
│   └── 4_IoT_Robotics_Workshop.png
│
├── accredify-ai/                      # Frontend Application (React + Vite + TypeScript)
│   ├── src/
│   │   ├── components/                # UI, Layout, Document Table, DocDetail
│   │   │   ├── analysis/DocDetail.tsx # Document inspection, preview & duplicate banners
│   │   │   └── documents/DocTable.tsx # Document listings with duplicate indicators
│   │   ├── pages/                     # Login, Staff Workspace, Admin Workspace, Landing
│   │   │   └── staff/index.tsx        # Upload component with pre-upload duplicate check
│   │   ├── services/api/index.ts      # REST API client with duplicate check methods
│   │   ├── types/index.ts             # TypeScript definitions (Doc, DuplicateInfo, etc.)
│   │   └── App.tsx                    # Client-side routing & route guards
│   ├── package.json
│   └── vite.config.ts
│
└── backend/                           # Backend Application (FastAPI + MySQL)
    ├── app/
    │   ├── api/v1/
    │   │   └── documents.py           # Upload, duplicate check, replacement & review APIs
    │   ├── core/                      # Config, Database engine, JWT Security
    │   ├── models/                    # SQLAlchemy Models (User, Document, ActivityLog)
    │   ├── schemas/                   # Pydantic Schemas (DocOut, DuplicateCheckResponse)
    │   ├── services/
    │   │   ├── duplicate_service.py   # SHA-256 calculation & duplicate detection logic
    │   │   ├── ocr_service.py         # PyMuPDF & python-docx extraction
    │   │   ├── export_service.py      # PDF & Excel report generation
    │   │   └── gemini_service.py      # Gemini analysis engine
    │   └── main.py                    # FastAPI application & CORS setup
    ├── test_duplicate_detection.py    # Automated test suite for duplicate detection
    ├── storage/uploads/               # Uploaded files physical store
    └── requirements.txt
```

---

## 🗄️ Database Schema (MySQL)

### `documents` Table
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | `VARCHAR(36)` | Primary Key (`d_...`) |
| `file_name` | `VARCHAR(255)` | Name of the uploaded file |
| `file_path` | `VARCHAR(512)` | Path on disk |
| `file_hash` | `VARCHAR(64)` | **SHA-256 hex digest (Indexed for fast lookup)** |
| `is_duplicate`| `BOOLEAN` | **Flag indicating if file is a duplicate** |
| `duplicate_of_id` | `VARCHAR(36)` | **Foreign key referencing original document ID** |
| `size` | `BIGINT` | File size in bytes |
| `uploaded_by` | `VARCHAR(36)` | FK referencing `users.id` |
| `department` | `VARCHAR(64)` | Department code (CSE, ECE, ISE, Mechanical, etc.) |
| `uploaded_at` | `DATETIME` | Timestamp of upload |
| `status` | `VARCHAR(50)` | `Uploaded`, `Needs Attention`, `Pending Admin Review`, `Verified`, `Returned for Correction` |
| `approved_at` | `DATETIME` | Timestamp of admin approval |
| `category` | `VARCHAR(64)` | `Workshop Report`, `Seminar Report`, `Guest Lecture Report`, `FDP Report` |
| `confidence` | `FLOAT` | AI extraction confidence score |
| `fields` | `JSON` | Structured extracted fields (title, date, venue, resourcePerson, participants, objectives) |
| `summary` | `TEXT` | Executive summary of event |
| `checklist` | `JSON` | 8-point completeness checklist |
| `ocr_text` | `TEXT` | Extracted text from document |
| `return_reason`| `TEXT` | Remarks provided by Admin if returned |

---

## ⚙️ Installation & Running

### 1. Backend Setup

```bash
cd backend
source venv/bin/activate
pip install -r requirements.txt
```

Start the FastAPI server:
```bash
PYTHONPATH=. uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```
*API will run at `http://localhost:8000` (Docs at `http://localhost:8000/docs`).*

---

### 2. Frontend Setup

```bash
cd accredify-ai
npm install
npm run dev
```
*Frontend will run at `http://localhost:5173`.*

---

## 🧪 Automated Testing

Run the automated test suite verifying all 9 duplicate evidence detection scenarios:

```bash
cd backend
PYTHONPATH=. ./venv/bin/python3 test_duplicate_detection.py
```

### Verified Test Cases:
1. **SHA-256 Hashing Verification:** Backend chunked hashing produces exact cryptographic digest.
2. **Pre-Upload Unique Check:** Unique files pass with `isDuplicate=False`.
3. **Original Document Upload:** Document stored with `is_duplicate=False` and hash recorded.
4. **Pre-Upload Duplicate Check:** Identical file is flagged with `isDuplicate=True`, showing original document details.
5. **Renamed File Duplicate Detection:** Renamed file (e.g. `different_name.pdf`) with identical bytes is detected via SHA-256.
6. **Duplicate Upload Recording:** Duplicate document is stored with `is_duplicate=True` and `duplicate_of_id` linked.
7. **RBAC & Cross-Department Protection:** Staff from another department cannot see unauthorized links or names; Admin receives full institutional visibility.
8. **Document Detail API:** Populates `duplicateOf` object with sanitized metadata.
9. **Correction & Replace Workflow:** Re-evaluates duplicate status when document is replaced with unique or duplicate content.

---

## 🔑 Demo Credentials

| Role | Email | Password | Department | Access / Scope |
| :--- | :--- | :--- | :--- | :--- |
| **Admin** | `admin@example-vvce-domain.ac.in` | `demo1234` | Administration | All departments, approval decisions, consolidated report export |
| **Staff (CSE)** | `staff@example-vvce-domain.ac.in` | `demo1234` | Computer Science | CSE workshop uploads, corrections, and submissions |
| **Staff (ECE)** | `ramesh.ece@example-vvce-domain.ac.in` | `demo1234` | ECE | ECE submissions and verification |

---

## 📡 Duplicate Detection & Workflow API Reference

| Endpoint | Method | Auth | Description |
| :--- | :--- | :--- | :--- |
| `/api/v1/documents/check-duplicate` | `POST` | Authenticated | Computes SHA-256 in memory and checks for duplicates before upload |
| `/api/v1/documents/upload` | `POST` | Staff | Uploads file, computes SHA-256, flags duplicates, runs OCR/AI analysis |
| `/api/v1/documents/{id}/replace` | `POST` | Staff (Owner) | Replaces document file, re-runs OCR, refreshes checklist and updates duplicate status |
| `/api/v1/documents/{id}/file` | `GET` | Authenticated (RBAC) | Streams/previews original document file (PDF, DOCX, image) |
| `/api/v1/admin/reports/summary` | `GET` | Admin | Retrieves approved activities summary with department filters |
| `/api/v1/admin/reports/excel` | `GET` | Admin | Downloads consolidated accreditation Excel report (`.xlsx`) |
| `/api/v1/admin/reports/pdf` | `GET` | Admin | Downloads consolidated accreditation PDF report (`.pdf`) |

---

## 🔒 Security & RBAC Guidelines

- **Zero Client-Side Hash Trust:** All SHA-256 hashes are calculated on the backend.
- **Cross-Department Privacy:** Staff members cannot view submissions from other staff or departments. Duplicate alerts for cross-department files display institutional notices without exposing sensitive paths or personal identities.
- **Admin Discretion:** Duplicate detection serves as an intelligent warning system. It informs the Admin with side-by-side evidence links without auto-rejecting, allowing legitimate multi-part or multi-department submissions to be reviewed appropriately.
