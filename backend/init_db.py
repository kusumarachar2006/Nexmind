import sys
from app.core.config import settings
from app.core.database import engine, Base
from app.models import User, Document, ActivityLog
from app.core.security import get_password_hash
from sqlalchemy.orm import Session

def init_tables():
    print(f"Connecting to MySQL database '{settings.DB_NAME}' on {settings.DB_HOST}:{settings.DB_PORT} as '{settings.DB_USER}'...")
    try:
        # Create all tables in accredify database only
        Base.metadata.create_all(bind=engine)
        print("Accredify tables initialized successfully!")
        
        # Seed initial Demo Admin if not exists
        with Session(engine) as db:
            admin_email = f"admin@{settings.VVCE_EMAIL_DOMAIN}".lower()
            admin = db.query(User).filter(User.email == admin_email).first()
            if not admin:
                admin = User(
                    id="a1",
                    email=admin_email,
                    name="Demo Admin",
                    dept="Administration",
                    role="ADMIN",
                    password_hash=get_password_hash("demo1234"),
                    active=True
                )
                db.add(admin)
                
            staff_email = f"staff@{settings.VVCE_EMAIL_DOMAIN}".lower()
            staff = db.query(User).filter(User.email == staff_email).first()
            if not staff:
                staff = User(
                    id="s1",
                    email=staff_email,
                    name="Demo Staff (Priya Nair)",
                    dept="Computer Science",
                    role="STAFF",
                    password_hash=get_password_hash("demo1234"),
                    active=True
                )
                db.add(staff)
                
            db.commit()
            print("Initial Admin and Staff accounts seeded successfully!")
            print(f"  Admin: {admin_email} (password: demo1234)")
            print(f"  Staff: {staff_email} (password: demo1234)")
            
    except Exception as e:
        print(f"\nConnection failed: {e}")
        sys.exit(1)

if __name__ == "__main__":
    init_tables()
