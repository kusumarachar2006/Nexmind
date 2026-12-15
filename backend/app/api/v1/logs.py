from typing import List
from datetime import datetime
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models import ActivityLog, User
from app.schemas import LogOut
from app.api.dependencies import require_admin

router = APIRouter(prefix="/admin/logs", tags=["admin-logs"])

@router.get("", response_model=List[LogOut])
def get_logs(db: Session = Depends(get_db), admin: User = Depends(require_admin)):
    logs = db.query(ActivityLog).order_by(ActivityLog.created_at.desc()).limit(100).all()
    return [
        LogOut(
            id=str(l.id),
            at=l.created_at.isoformat() if isinstance(l.created_at, datetime) else str(l.created_at),
            text=l.text
        )
        for l in logs
    ]
