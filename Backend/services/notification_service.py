import os
import smtplib

from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart


def send_notification_email(data):
    to_email = data.get("to_email", "").strip()
    subject = data.get("subject", "").strip()
    body = data.get("body", "").strip()

    if not to_email or not subject or not body:
        return {
            "success": False,
            "message": "Recipient email, subject, and body are required."
        }

    smtp_email = os.getenv("SMTP_EMAIL")
    smtp_password = os.getenv("SMTP_PASSWORD")

    # DEMO MODE
    if not smtp_email or not smtp_password:
        return {
            "success": True,
            "message": "SMTP not configured. Email simulated successfully.",
            "preview": {
                "to": to_email,
                "subject": subject,
                "body": body,
            }
        }

    try:
        msg = MIMEMultipart()
        msg["From"] = smtp_email
        msg["To"] = to_email
        msg["Subject"] = subject

        msg.attach(MIMEText(body, "plain"))

        server = smtplib.SMTP("smtp.gmail.com", 587)
        server.starttls()

        server.login(smtp_email, smtp_password)

        server.sendmail(
            smtp_email,
            to_email,
            msg.as_string()
        )

        server.quit()

        return {
            "success": True,
            "message": "Notification email sent successfully.",
            "preview": {
                "to": to_email,
                "subject": subject,
                "body": body,
            }
        }

    except Exception as e:
        return {
            "success": False,
            "message": f"Failed to send email: {str(e)}"
        }