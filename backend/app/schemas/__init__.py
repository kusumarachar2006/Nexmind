from typing import List, Optional, Literal, Dict, Any
from datetime import datetime
from pydantic import BaseModel, Field

# User Schemas
class UserBase(BaseModel):
    name: str
    email: str
    dept: str
    role: Literal["ADMIN", "STAFF"] = "STAFF"
    active: bool = True

class UserCreate(BaseModel):
    name: str
    email: str
    dept: str

class UserUpdate(BaseModel):
    name: Optional[str] = None
    dept: Optional[str] = None
    active: Optional[bool] = None

class UserOut(BaseModel):
    id: str
    name: str
    email: str
    dept: str
    role: str
    active: bool

    class Config:
        from_attributes = True

# Auth Schemas
class LoginRequest(BaseModel):
    email: str
    password: str

class TokenResponse(BaseModel):
    token: str
    user: UserOut

# Workshop Report Schemas
class WorkshopFields(BaseModel):
    title: str = ""
    date: str = ""
    venue: str = ""
    resourcePerson: str = ""
    participants: str = ""
    objectives: str = ""

class CheckItem(BaseModel):
    key: str
    label: str
    state: Literal["Present", "Missing", "Needs Manual Verification"]
    verified: bool = False
    source: str = ""

# Duplicate Detection Schemas
class DuplicateInfoOut(BaseModel):
    originalDocId: str
    originalFileName: str
    originalTitle: Optional[str] = None
    uploadedAt: str
    status: str
    department: Optional[str] = None
    uploaderName: Optional[str] = None
    sameUploader: bool = True
    canAccess: bool = True

class DuplicateCheckResponse(BaseModel):
    isDuplicate: bool
    fileHash: str
    message: str
    duplicateDetails: Optional[DuplicateInfoOut] = None

class DocOut(BaseModel):
    id: str
    fileName: str
    size: int
    uploadedBy: str
    uploaderName: Optional[str] = None
    department: Optional[str] = None
    uploadedAt: str
    status: str
    approvedAt: Optional[str] = None
    category: str = "Workshop Report"
    confidence: float = 0.95
    fields: WorkshopFields
    summary: str = ""
    checklist: List[CheckItem] = []
    ocrText: str = ""
    returnReason: Optional[str] = None
    # Duplicate Detection
    fileHash: Optional[str] = None
    isDuplicate: bool = False
    duplicateOf: Optional[DuplicateInfoOut] = None

    class Config:
        from_attributes = True

class UpdateVerificationRequest(BaseModel):
    fields: WorkshopFields
    checklist: List[CheckItem]
    category: Optional[str] = "Workshop Report"

class ReviewRequest(BaseModel):
    approve: bool
    reason: Optional[str] = None

class LogOut(BaseModel):
    id: str
    at: str
    text: str

    class Config:
        from_attributes = True

# Attendance Schemas
class AttendanceEntry(BaseModel):
    id: str
    name: str
    usn: str
    hasSignature: bool = False
    isDuplicate: bool = False
    verified: bool = False
    notes: Optional[str] = None

class AttendanceSheetOut(BaseModel):
    id: str
    documentId: str
    fileName: str
    detectedCount: int
    verifiedCount: int
    reportParticipantCount: int
    countMismatch: bool
    status: str
    entries: List[AttendanceEntry]
    uploadedAt: str

    class Config:
        from_attributes = True

class UpdateAttendanceRequest(BaseModel):
    verifiedCount: int
    entries: List[AttendanceEntry]
    status: Optional[str] = "Verified"

# Report Export Summary Schemas
class ReportSummaryActivity(BaseModel):
    id: str
    category: str
    title: str
    date: str
    department: str
    uploaderName: str
    participants: str
    venue: str
    resourcePerson: str
    approvedAt: Optional[str]
    supportingEvidence: str

class AccreditationSummaryOut(BaseModel):
    totalApprovedActivities: int
    totalApprovedSubmissions: int
    departmentBreakdown: Dict[str, int]
    categoryBreakdown: Dict[str, int]
    activities: List[ReportSummaryActivity]
