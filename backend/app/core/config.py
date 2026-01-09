from pydantic_settings import BaseSettings
from typing import Optional
from pathlib import Path

class Settings(BaseSettings):
    # API Settings
    api_title: str = "Packet Breaker API"
    api_version: str = "1.0.0"
    
    # CORS
    cors_origins: list = ["http://localhost:3000"]
    
    # AI Provider Settings
    ai_provider: str = "openai"  # Can be swapped later
    openai_api_key: Optional[str] = None
    default_model: str = "gpt-4o-mini"
    default_temperature: float = 0.7
    
    # Security
    secret_key: Optional[str] = None
    
    # Email/SMTP Settings
    smtp_server: str = "smtp.gmail.com"
    smtp_port: int = 587
    sender_email: Optional[str] = None
    sender_password: Optional[str] = None
    
    class Config:
        env_file = str(Path(__file__).resolve().parents[2] / ".env")
        case_sensitive = False

settings = Settings()
