import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import os
from dotenv import load_dotenv

load_dotenv()

class EmailService:
    def __init__(self):
        self.smtp_server = os.getenv("SMTP_SERVER", "smtp.gmail.com")
        self.smtp_port = int(os.getenv("SMTP_PORT", "587"))
        self.sender_email = os.getenv("SENDER_EMAIL", "noreply@packetbreaker.ai")
        self.sender_password = os.getenv("SENDER_PASSWORD", "")
    
    def send_verification_email(self, recipient_email: str, code: str, purpose: str = "signup") -> bool:
        """Send verification code email."""
        try:
            if not self.sender_password:
                print(f"Warning: No SENDER_PASSWORD configured. Code for {recipient_email}: {code}")
                return True
            
            subject = "Verify your Packet Breaker account" if purpose == "signup" else "Verify your login"
            
            body = f"""
            <html>
                <body style="font-family: Arial, sans-serif; background-color: #f4f4f4; padding: 20px;">
                    <div style="max-width: 500px; margin: 0 auto; background-color: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
                        <h2 style="color: #10b981; margin-bottom: 20px;">Packet Breaker Verification</h2>
                        <p style="color: #333; font-size: 16px; margin-bottom: 20px;">
                            Your verification code is:
                        </p>
                        <div style="background-color: #f0f9ff; border: 2px solid #10b981; border-radius: 8px; padding: 20px; text-align: center; margin: 20px 0;">
                            <h1 style="color: #10b981; letter-spacing: 5px; margin: 0; font-size: 32px;">{code}</h1>
                        </div>
                        <p style="color: #666; font-size: 14px; margin-bottom: 10px;">
                            This code expires in 10 minutes.
                        </p>
                        <p style="color: #999; font-size: 12px;">
                            If you didn't request this code, please ignore this email.
                        </p>
                    </div>
                </body>
            </html>
            """
            
            message = MIMEMultipart("alternative")
            message["Subject"] = subject
            message["From"] = self.sender_email
            message["To"] = recipient_email
            
            message.attach(MIMEText(body, "html"))
            
            with smtplib.SMTP(self.smtp_server, self.smtp_port) as server:
                server.starttls()
                server.login(self.sender_email, self.sender_password)
                server.sendmail(self.sender_email, recipient_email, message.as_string())
            
            return True
        except Exception as e:
            print(f"Error sending email: {e}")
            return False

# Global instance
email_service = EmailService()
