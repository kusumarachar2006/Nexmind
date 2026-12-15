import uuid
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.config import settings
from app.core.security import get_password_hash
from app.models import User, ActivityLog
from app.schemas import UserOut, UserCreate, UserUpdate
from app.api.dependencies import require_admin
from app.api.v1.auth import is_valid_domain

router = APIRouter(prefix="/admin/users", tags=["admin-users"])

@router.get("", response_model=List[UserOut])
def list_staff(db: Session = Depends(get_db), admin: User = Depends(require_admin)):
    users = db.query(User).filter(User.role == "STAFF").all()
    return [UserOut.from_orm(u) for u in users]

@router.post("", response_model=UserOut, status_code=status.HTTP_201_CREATED)
def create_staff(
    req: UserCreate, 
    db: Session = Depends(get_db), 
    admin: User = Depends(require_admin)
):
    email = req.email.strip().lower()
    if not is_valid_domain(email):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Email must belong to @{settings.VVCE_EMAIL_DOMAIN}"
        )

    existing = db.query(User).filter(User.email == email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email already exists."
        )

    staff_user = User(
        id=f"s_{uuid.uuid4().hex[:8]}",
        name=req.name.strip(),
        email=email,
        dept=req.dept.strip(),
        role="STAFF",
        password_hash=get_password_hash(settings.DEFAULT_STAFF_PASSWORD),
        active=True
    )
    db.add(staff_user)
    
    log = ActivityLog(user_id=admin.id, text=f"Admin created staff account {email}")
    db.add(log)
    db.commit()
    db.refresh(staff_user)

    return UserOut.from_orm(staff_user)

@router.patch("/{user_id}", response_model=UserOut)
def update_staff(
    user_id: str,
    req: UserUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    if req.name is not None:
        user.name = req.name.strip()
    if req.dept is not None:
        user.dept = req.dept.strip()
    if req.active is not None:
        user.active = req.active
        action = "activated" if user.active else "deactivated"
        db.add(ActivityLog(user_id=admin.id, text=f"Admin {action} {user.name}"))

    db.commit()
    db.refresh(user)
    return UserOut.from_orm(user)
