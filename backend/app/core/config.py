import os
from pathlib import Path
from pydantic_settings import BaseSettings

BASE_DIR = Path(__file__).resolve().parent.parent.parent

class Settings(BaseSettings):
    PROJECT_NAME: str = "Accredify AI Backend"
    API_V1_STR: str = "/api/v1"
    
    # Database Settings
    DB_USER: str = "root"
    DB_PASSWORD: str = ""
    DB_HOST: str = "127.0.0.1"
    DB_PORT: int = 3306
    DB_NAME: str = "accredify"
    
    # Institution Email Domain Validation
    VVCE_EMAIL_DOMAIN: str = "example-vvce-domain.ac.in"
    
    # Security & JWT
    JWT_SECRET: str = "accredify-ai-super-secret-key-vvce-2026"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 1 day
    
    # AI & Services
    GEMINI_API_KEY: str = ""
    
    # Storage
    STORAGE_DIR: Path = BASE_DIR / "storage" / "uploads"
    
    # Default password assigned to staff accounts created by Admin
    DEFAULT_STAFF_PASSWORD: str = "demo1234"

    @property
    def DATABASE_URL(self) -> str:
        # URL encode password if it has special characters
        import urllib.parse
        encoded_password = urllib.parse.quote_plus(self.DB_PASSWORD)
        return f"mysql+pymysql://{self.DB_USER}:{encoded_password}@{self.DB_HOST}:{self.DB_PORT}/{self.DB_NAME}?charset=utf8mb4"

    class Config:
        env_file = str(BASE_DIR / ".env")
        env_file_encoding = "utf-8"
        case_sensitive = True
        extra = "allow"

settings = Settings()
settings.STORAGE_DIR.mkdir(parents=True, exist_ok=True)
