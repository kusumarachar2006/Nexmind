import uuid
from datetime import datetime
from sqlalchemy import Column, String, Boolean, DateTime, Float, BigInteger, Text, JSON, ForeignKey, Integer
from sqlalchemy.orm import relationship
from app.core.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(String(36), primary_key=True, default=lambda: f"u_{uuid.uuid4().hex[:12]}")
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    name = Column(String(255), nullable=False)
    dept = Column(String(255), nullable=False)
    role = Column(String(20), nullable=False, default="STAFF")  # ADMIN or STAFF
    active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    documents = relationship("Document", back_populates="uploader", cascade="all, delete-orphan")

class Document(Base):
    __tablename__ = "documents"

    id = Column(String(36), primary_key=True, default=lambda: f"d_{uuid.uuid4().hex[:12]}")
    file_name = Column(String(255), nullable=False)
    file_path = Column(String(512), nullable=False)
    size = Column(BigInteger, nullable=False)
    uploaded_by = Column(String(36), ForeignKey("users.id"), nullable=False)
    department = Column(String(64), nullable=True)
    uploaded_at = Column(DateTime, default=datetime.utcnow)
    status = Column(String(50), default="Uploaded", nullable=False)
    approved_at = Column(DateTime, nullable=True)
    category = Column(String(64), default="Workshop Report", nullable=False)
    confidence = Column(Float, default=0.95)
    
    # Duplicate Detection
    file_hash = Column(String(64), index=True, nullable=True)
    is_duplicate = Column(Boolean, default=False, nullable=False)
    duplicate_of_id = Column(String(36), nullable=True)
    
    # Structured JSON fields matching frontend schema
    fields = Column(JSON, nullable=False)  # {title, date, venue, resourcePerson, participants, objectives}
    summary = Column(Text, nullable=True)
    checklist = Column(JSON, nullable=False)  # List of CheckItem: [{key, label, state, verified, source}]
    ocr_text = Column(Text, nullable=True)
    return_reason = Column(Text, nullable=True)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    uploader = relationship("User", back_populates="documents")
    attendance_sheets = relationship("AttendanceSheet", back_populates="document", cascade="all, delete-orphan")

class AttendanceSheet(Base):
    __tablename__ = "attendance_sheets"

    id = Column(String(36), primary_key=True, default=lambda: f"att_{uuid.uuid4().hex[:12]}")
    document_id = Column(String(36), ForeignKey("documents.id", ondelete="CASCADE"), nullable=False)
    file_name = Column(String(255), nullable=False)
    file_path = Column(String(512), nullable=False)
    detected_count = Column(Integer, default=0, nullable=False)
    verified_count = Column(Integer, default=0, nullable=False)
    report_participant_count = Column(Integer, default=0, nullable=False)
    count_mismatch = Column(Boolean, default=False, nullable=False)
    status = Column(String(50), default="Needs Review", nullable=False)  # Needs Review | Verified
    entries = Column(JSON, nullable=False)  # List of {id, name, usn, has_signature, is_duplicate, verified, notes}
    uploaded_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    document = relationship("Document", back_populates="attendance_sheets")

class ActivityLog(Base):
    __tablename__ = "activity_logs"

    id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(String(36), ForeignKey("users.id"), nullable=True)
    text = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
