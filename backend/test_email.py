import smtplib
from email.mime.text import MIMEText

def test_email():
    try:
        smtp_server = "smtp.gmail.com"
        smtp_port = 587
        sender_email = "packetbreaker@gmail.com"
        sender_password = "dzfz ogsk onod xfme"
        
        msg = MIMEText("Test email from Packet Breaker")
        msg['Subject'] = "Test Email"
        msg['From'] = sender_email
        msg['To'] = "packetbreaker@gmail.com"
        
        server = smtplib.SMTP(smtp_server, smtp_port)
        server.starttls()
        server.login(sender_email, sender_password)
        server.sendmail(sender_email, "packetbreaker@gmail.com", msg.as_string())
        server.quit()
        
        print("✅ Test email sent successfully!")
        return True
        
    except Exception as e:
        print(f"❌ Test email failed: {e}")
        return False

if __name__ == "__main__":
    test_email()
