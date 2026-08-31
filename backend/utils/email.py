import os
import smtplib
from email.message import EmailMessage

from dotenv import load_dotenv

load_dotenv()


def send_password_reset_email(
    recipient_email: str,
    reset_link: str,
) -> None:
    smtp_host = os.getenv("SMTP_HOST")
    smtp_port = int(os.getenv("SMTP_PORT", "587"))
    smtp_username = os.getenv("SMTP_USERNAME")
    smtp_password = os.getenv("SMTP_PASSWORD")
    smtp_from = os.getenv("SMTP_FROM")

    if not all(
        [
            smtp_host,
            smtp_username,
            smtp_password,
            smtp_from,
        ]
    ):
        raise RuntimeError(
            "SMTP email configuration is missing"
        )

    message = EmailMessage()

    message["Subject"] = "Smart City Management - Password Reset"
    message["From"] = smtp_from
    message["To"] = recipient_email

    message.set_content(
        f"""Hello,

We received a request to reset your Smart City Management account password.

Click the link below to reset your password:

{reset_link}

This link will expire in 30 minutes.

If you did not request a password reset, you can safely ignore this email.

Regards,
Smart City Management Team
"""
    )

    with smtplib.SMTP(smtp_host, smtp_port) as server:
        server.starttls()
        server.login(
            smtp_username,
            smtp_password,
        )
        server.send_message(message)