import sqlite3
import json
from datetime import datetime
from typing import Optional, Dict, Any

DB_PATH = "packet_breaker.db"

def init_db():
    """Initialize the database with required tables."""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    # Users table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            verified BOOLEAN DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    
    # Verification codes table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS verification_codes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT NOT NULL,
            code TEXT NOT NULL,
            purpose TEXT NOT NULL,
            expires_at TIMESTAMP NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    
    conn.commit()
    conn.close()

class User:
    @staticmethod
    def create(email: str, password_hash: str) -> bool:
        """Create a new user account."""
        try:
            conn = sqlite3.connect(DB_PATH)
            cursor = conn.cursor()
            cursor.execute(
                "INSERT INTO users (email, password_hash, verified) VALUES (?, ?, ?)",
                (email, password_hash, False)
            )
            conn.commit()
            conn.close()
            return True
        except sqlite3.IntegrityError:
            return False

    @staticmethod
    def get_by_email(email: str) -> Optional[Dict[str, Any]]:
        """Get user by email."""
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        cursor.execute("SELECT id, email, password_hash, verified FROM users WHERE email = ?", (email,))
        row = cursor.fetchone()
        conn.close()
        
        if row:
            return {
                "id": row[0],
                "email": row[1],
                "password_hash": row[2],
                "verified": bool(row[3])
            }
        return None

    @staticmethod
    def verify_account(email: str) -> bool:
        """Mark account as verified."""
        try:
            conn = sqlite3.connect(DB_PATH)
            cursor = conn.cursor()
            cursor.execute("UPDATE users SET verified = 1 WHERE email = ?", (email,))
            conn.commit()
            conn.close()
            return True
        except:
            return False

    @staticmethod
    def check_password(password_hash: str, password: str) -> bool:
        """Check if password matches hash."""
        from passlib.context import CryptContext
        pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
        return pwd_context.verify(password, password_hash)

class VerificationCode:
    @staticmethod
    def create(email: str, purpose: str = "signup") -> str:
        """Create a verification code for an email."""
        import random
        import string
        from datetime import datetime, timedelta
        
        code = ''.join(random.choices(string.digits, k=6))
        expires_at = datetime.now() + timedelta(minutes=10)
        
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        cursor.execute(
            "INSERT INTO verification_codes (email, code, purpose, expires_at) VALUES (?, ?, ?, ?)",
            (email, code, purpose, expires_at)
        )
        conn.commit()
        conn.close()
        
        return code

    @staticmethod
    def verify(email: str, code: str, purpose: str = "signup") -> bool:
        """Verify a code for an email."""
        from datetime import datetime
        
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        cursor.execute(
            "SELECT id FROM verification_codes WHERE email = ? AND code = ? AND purpose = ? AND expires_at > ?",
            (email, code, purpose, datetime.now())
        )
        row = cursor.fetchone()
        
        if row:
            # Delete all used codes for this email
            cursor.execute("DELETE FROM verification_codes WHERE email = ? AND purpose = ?", (email, purpose))
            conn.commit()
            conn.close()
            return True
        
        conn.close()
        return False
