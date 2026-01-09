from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import sqlite3
import random
import string
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from datetime import datetime, timedelta
from passlib.context import CryptContext
import base64
import os
from dotenv import load_dotenv

router = APIRouter()
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
DB_PATH = "packet_breaker.db"

# Load environment variables
load_dotenv()

# Initialize DB
def init_db():
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                email TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                verified BOOLEAN DEFAULT 0,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        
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
        print("✅ Database initialized")
    except Exception as e:
        print(f"❌ Database error: {e}")

# Email sending function
def send_verification_email(email: str, code: str, purpose: str):
    try:
        smtp_server = "smtp.gmail.com"
        smtp_port = 587
        sender_email = "packetbreaker@gmail.com"
        sender_password = "dzfz ogsk onod xfme"
        
        msg = MIMEMultipart()
        msg['From'] = sender_email
        msg['To'] = email
        msg['Subject'] = f"Packet Breaker - {purpose.capitalize()} Code"
        
        body = f"""
        Your {purpose} verification code is: {code}
        
        This code will expire in 10 minutes.
        
        If you didn't request this code, please ignore this email.
        """
        
        msg.attach(MIMEText(body, 'plain'))
        
        server = smtplib.SMTP(smtp_server, smtp_port)
        server.starttls()
        server.login(sender_email, sender_password)
        text = msg.as_string()
        server.sendmail(sender_email, email, text)
        server.quit()
        
        print(f"✅ {purpose.capitalize()} code sent to {email}: {code}")
        return True
        
    except Exception as e:
        print(f"❌ Email sending failed: {e}")
        print(f"✅ {purpose.capitalize()} code for {email}: {code}")
        return False

init_db()

# Pydantic Models
class SignupRequest(BaseModel):
    email: str
    password: str

class SignupResponse(BaseModel):
    message: str
    email: str

class VerifySignupRequest(BaseModel):
    email: str
    code: str

class VerifySignupResponse(BaseModel):
    message: str
    verified: bool

class LoginRequest(BaseModel):
    email: str
    password: str

class LoginResponse(BaseModel):
    message: str
    email: str

class VerifyLoginRequest(BaseModel):
    email: str
    code: str

class VerifyLoginResponse(BaseModel):
    message: str
    token: str
    email: str

# Test endpoint
@router.get("/auth/test")
async def test():
    return {"status": "ok", "message": "Auth router is working"}

# Signup endpoint
@router.post("/auth/signup", response_model=SignupResponse)
async def signup(request: SignupRequest):
    try:
        if not request.email or "@" not in request.email:
            raise HTTPException(status_code=400, detail="Invalid email")
        
        if not request.password or len(request.password) < 8:
            raise HTTPException(status_code=400, detail="Password must be 8+ chars")
        
        # Truncate password to 72 chars for bcrypt compatibility
        truncated_password = request.password[:72] if len(request.password) > 72 else request.password
        
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        # Check if exists
        cursor.execute("SELECT id FROM users WHERE email = ?", (request.email,))
        if cursor.fetchone():
            conn.close()
            raise HTTPException(status_code=409, detail="Email already registered")
        
        # Create user
        password_hash = pwd_context.hash(truncated_password)
        cursor.execute(
            "INSERT INTO users (email, password_hash, verified) VALUES (?, ?, ?)",
            (request.email, password_hash, False)
        )
        conn.commit()
        
        # Generate code
        code = ''.join(random.choices(string.digits, k=6))
        expires_at = datetime.now() + timedelta(minutes=10)
        
        cursor.execute(
            "INSERT INTO verification_codes (email, code, purpose, expires_at) VALUES (?, ?, ?, ?)",
            (request.email, code, "signup", expires_at)
        )
        conn.commit()
        conn.close()
        
        # Send email with verification code
        send_verification_email(request.email, code, "signup")
        
        return SignupResponse(
            message="Signup successful. Check your email for the verification code.",
            email=request.email
        )
    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Signup error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# Verify signup endpoint
@router.post("/auth/verify-signup", response_model=VerifySignupResponse)
async def verify_signup(request: VerifySignupRequest):
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        cursor.execute(
            "SELECT id FROM verification_codes WHERE email = ? AND code = ? AND purpose = ? AND expires_at > ?",
            (request.email, request.code, "signup", datetime.now())
        )
        
        if not cursor.fetchone():
            conn.close()
            raise HTTPException(status_code=400, detail="Invalid or expired code")
        
        # Delete codes
        cursor.execute("DELETE FROM verification_codes WHERE email = ? AND purpose = ?", (request.email, "signup"))
        
        # Verify user
        cursor.execute("UPDATE users SET verified = 1 WHERE email = ?", (request.email,))
        conn.commit()
        conn.close()
        
        print(f"✅ {request.email} verified successfully\n")
        
        return VerifySignupResponse(message="Account verified!", verified=True)
    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Verify signup error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# Login endpoint
@router.post("/auth/login", response_model=LoginResponse)
async def login(request: LoginRequest):
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        cursor.execute("SELECT id, password_hash FROM users WHERE email = ?", (request.email,))
        row = cursor.fetchone()
        
        # Truncate password to 72 chars for bcrypt compatibility
        truncated_password = request.password[:72] if len(request.password) > 72 else request.password
        
        if not row or not pwd_context.verify(truncated_password, row[1]):
            conn.close()
            raise HTTPException(status_code=401, detail="Invalid email or password")
        
        # Generate code
        code = ''.join(random.choices(string.digits, k=6))
        expires_at = datetime.now() + timedelta(minutes=10)
        
        cursor.execute(
            "INSERT INTO verification_codes (email, code, purpose, expires_at) VALUES (?, ?, ?, ?)",
            (request.email, code, "login", expires_at)
        )
        conn.commit()
        conn.close()
        
        # Send email with verification code
        send_verification_email(request.email, code, "login")
        
        return LoginResponse(
            message="Verification code sent to your email",
            email=request.email
        )
    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Login error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# Verify login endpoint
@router.post("/auth/verify-login", response_model=VerifyLoginResponse)
async def verify_login(request: VerifyLoginRequest):
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        cursor.execute(
            "SELECT id FROM verification_codes WHERE email = ? AND code = ? AND purpose = ? AND expires_at > ?",
            (request.email, request.code, "login", datetime.now())
        )
        
        if not cursor.fetchone():
            conn.close()
            raise HTTPException(status_code=400, detail="Invalid or expired code")
        
        # Delete codes
        cursor.execute("DELETE FROM verification_codes WHERE email = ? AND purpose = ?", (request.email, "login"))
        
        # Get user
        cursor.execute("SELECT id FROM users WHERE email = ?", (request.email,))
        user_row = cursor.fetchone()
        conn.commit()
        conn.close()
        
        if not user_row:
            raise HTTPException(status_code=401, detail="User not found")
        
        token = base64.b64encode(f"{request.email}:{user_row[0]}".encode()).decode()
        
        print(f"✅ {request.email} logged in successfully\n")
        
        return VerifyLoginResponse(
            message="Login successful!",
            token=token,
            email=request.email
        )
    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Verify login error: {e}")
        raise HTTPException(status_code=500, detail=str(e))
