# Packet Breaker Authentication Setup

## Overview
The authentication system includes:
- User signup with email verification
- Login with email verification codes
- Secure password hashing with bcrypt
- 6-digit verification codes sent to email
- Codes expire after 10 minutes

## Backend Setup

### 1. Install Dependencies
The required packages for authentication are already in `requirements.txt`:
- passlib[bcrypt] - Password hashing
- python-jose - JWT token handling
- python-dotenv - Environment variables

### 2. Configure Email Service

Create a `.env` file in the backend directory:

```env
SMTP_SERVER=smtp.gmail.com
SMTP_PORT=587
SENDER_EMAIL=your-email@gmail.com
SENDER_PASSWORD=your-app-password
```

**For Gmail Users:**
1. Enable 2-factor authentication on your Google account
2. Visit https://myaccount.google.com/apppasswords
3. Generate an app-specific password
4. Use that password as `SENDER_PASSWORD`

**For Other Email Providers:**
- Gmail: `smtp.gmail.com:587`
- Outlook: `smtp-mail.outlook.com:587`
- Yahoo: `smtp.mail.yahoo.com:587`

### 3. Database
The system automatically creates a SQLite database (`packet_breaker.db`) with:
- `users` table - Stores user accounts
- `verification_codes` table - Stores temporary verification codes

## Authentication Flow

### Signup Flow
1. User enters email and password
2. Password is hashed with bcrypt
3. User account created in database
4. 6-digit verification code generated and sent to email
5. User enters code to verify email
6. Account marked as verified
7. User logged in and redirected to homepage

### Login Flow
1. User enters email and password
2. Password validated against stored hash
3. 6-digit verification code generated and sent to email
4. User enters code to verify identity
5. Authentication token generated
6. User logged in and redirected to homepage

## API Endpoints

### POST /api/v1/auth/signup
**Request:**
```json
{
  "email": "user@example.com",
  "password": "securepassword123"
}
```

**Response:**
```json
{
  "message": "Signup successful. Check your email for the verification code.",
  "email": "user@example.com"
}
```

### POST /api/v1/auth/verify-signup
**Request:**
```json
{
  "email": "user@example.com",
  "code": "123456"
}
```

**Response:**
```json
{
  "message": "Account verified successfully!",
  "verified": true
}
```

### POST /api/v1/auth/login
**Request:**
```json
{
  "email": "user@example.com",
  "password": "securepassword123"
}
```

**Response:**
```json
{
  "message": "Login verification code sent to your email",
  "email": "user@example.com"
}
```

### POST /api/v1/auth/verify-login
**Request:**
```json
{
  "email": "user@example.com",
  "code": "123456"
}
```

**Response:**
```json
{
  "message": "Login successful!",
  "token": "base64-encoded-token",
  "email": "user@example.com"
}
```

## Frontend Setup

### 1. Update .env.local
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### 2. Auth Pages
- `/auth/signup` - Two-step signup with email verification
- `/auth/login` - Two-step login with email verification

### 3. Local Storage
User data is stored in browser's localStorage:
- `pb-user-email` - User's email address
- `pb-auth-token` - Authentication token (from login)
- `pb-user-verified` - Whether user is verified

## Testing

### Test Signup
1. Go to http://localhost:3000/auth/signup
2. Enter email and password
3. Check email for 6-digit code (or check console if SMTP not configured)
4. Enter code to verify
5. Redirected to homepage

### Test Login
1. Go to http://localhost:3000/auth/login
2. Enter registered email and password
3. Check email for 6-digit code
4. Enter code to verify
5. Redirected to homepage

## Security Notes

- Passwords are hashed with bcrypt (not stored in plain text)
- Verification codes expire after 10 minutes
- Codes are 6 random digits
- Database uses SQLite (for development, consider PostgreSQL for production)
- HTTPS should be used in production
- Environment variables store sensitive data (never commit .env files)

## Troubleshooting

### Email not sending?
1. Check `.env` file has correct SMTP credentials
2. Check SMTP_SERVER and SMTP_PORT are correct for your provider
3. Check if app password is used (for Gmail)
4. Check if "Less secure app access" is enabled (if not using app password)

### Verification code not working?
1. Code expires after 10 minutes
2. Code must be exactly 6 digits
3. Email must match signup email

### "Email already registered" error?
1. User already has an account
2. Use login instead
3. Or use a different email address
