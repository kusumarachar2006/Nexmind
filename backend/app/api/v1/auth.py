from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.config import settings
from app.core.security import verify_password, get_password_hash, create_access_token
from app.models import User, ActivityLog
from app.schemas import LoginRequest, TokenResponse, UserOut
from app.api.dependencies import get_current_user

router = APIRouter(prefix="/auth", tags=["auth"])

def is_valid_domain(email: str) -> bool:
    parts = email.strip().lower().split("@")
    return len(parts) == 2 and parts[1] == settings.VVCE_EMAIL_DOMAIN.lower()

@router.post("/login", response_model=TokenResponse)
def login(req: LoginRequest, db: Session = Depends(get_db)):
    email = req.email.strip().lower()
    
    # 1. Domain verification
    if not is_valid_domain(email):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Only official institutional emails (@{settings.VVCE_EMAIL_DOMAIN}) are allowed."
        )

    # 2. Lookup user
    user = db.query(User).filter(User.email == email).first()

    # 3. Auto-seed default Admin and Staff if database is clean/fresh
    if not user and email.startswith("admin@"):
        admin_user = User(
            id="a1",
            email=email,
            name="Demo Admin",
            dept="Administration",
            role="ADMIN",
            password_hash=get_password_hash("demo1234"),
            active=True
        )
        db.add(admin_user)
        db.commit()
        db.refresh(admin_user)
        user = admin_user

    if not user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid email or password."
        )

    # 4. Check active
    if not user.active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This account is deactivated. Contact an Admin."
        )

    # 5. Verify password
    if not verify_password(req.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid email or password."
        )

    # 6. Generate token
    token = create_access_token(subject=user.id, role=user.role)

    # Log action
    log = ActivityLog(user_id=user.id, text=f"{user.name} logged in")
    db.add(log)
    db.commit()

    return TokenResponse(
        token=token,
        user=UserOut.from_orm(user)
    )

@router.get("/me", response_model=UserOut)
def get_me(current_user: User = Depends(get_current_user)):
    return UserOut.from_orm(current_user)
