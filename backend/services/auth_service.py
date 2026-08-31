import os
import random
import smtplib
from datetime import datetime, timedelta, timezone
from email.message import EmailMessage

from jose import jwt
from sqlalchemy.orm import Session

from models.citizen_profile import CitizenProfile
from models.user import User
from schemas.auth import LoginRequest, RegisterRequest
from utils.jwt import create_access_token
from utils.security import hash_password, verify_password


RESET_OTP_EXPIRE_MINUTES = 10

# Local/demo OTP storage
password_reset_otps = {}


def register_user(db: Session, data: RegisterRequest) -> User:
    existing_user = db.query(User).filter(User.email == data.email).first()

    if existing_user:
        raise ValueError("Email already registered")

    user = User(
        full_name=data.full_name,
        email=data.email,
        password_hash=hash_password(data.password),
        role=data.role,
    )

    db.add(user)
    db.flush()

    if data.role == "citizen":
        citizen_profile = CitizenProfile(
            user_id=user.id,
            phone=None,
            address=None,
            city=None,
            state=None,
            pincode=None,
        )

        db.add(citizen_profile)

    db.commit()
    db.refresh(user)

    return user


def login_user(db: Session, data: LoginRequest) -> str:
    user = db.query(User).filter(User.email == data.email).first()

    if not user or not verify_password(data.password, user.password_hash):
        raise ValueError("Invalid email or password")

    if not user.is_active:
        raise ValueError("User account is inactive")

    token = create_access_token(
        {
            "sub": str(user.id),
            "role": user.role,
        }
    )

    return token


def request_password_reset_otp(
    db: Session,
    email: str,
) -> None:
    user = db.query(User).filter(User.email == email).first()

    if not user:
        return

    otp = str(random.randint(100000, 999999))

    expires_at = datetime.now(timezone.utc) + timedelta(
        minutes=RESET_OTP_EXPIRE_MINUTES
    )

    password_reset_otps[email] = {
        "otp": otp,
        "expires_at": expires_at,
        "user_id": user.id,
    }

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
        raise RuntimeError("SMTP email configuration is missing")

    message = EmailMessage()

    message["Subject"] = "Smart City Management - Password Reset OTP"
    message["From"] = smtp_from
    message["To"] = email

    message.set_content(
        f"""Hello,

Your Smart City Management password reset OTP is:

{otp}

This OTP is valid for 10 minutes.

If you did not request a password reset, please ignore this email.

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


def verify_password_reset_otp(
    db: Session,
    email: str,
    otp: str,
) -> None:
    reset_data = password_reset_otps.get(email)

    if not reset_data:
        raise ValueError(
            "OTP not found. Please request a new OTP."
        )

    if datetime.now(timezone.utc) > reset_data["expires_at"]:
        password_reset_otps.pop(email, None)
        raise ValueError(
            "OTP has expired. Please request a new OTP."
        )

    if reset_data["otp"] != otp:
        raise ValueError("Invalid OTP")

    user = db.query(User).filter(
        User.id == reset_data["user_id"]
    ).first()

    if not user:
        raise ValueError("User not found")

    # IMPORTANT:
    # Do NOT remove the OTP here.
    # It is needed by reset_user_password().


def reset_user_password(
    db: Session,
    email: str,
    otp: str,
    new_password: str,
) -> None:
    reset_data = password_reset_otps.get(email)

    if not reset_data:
        raise ValueError("OTP not found. Please request a new OTP.")

    if datetime.now(timezone.utc) > reset_data["expires_at"]:
        password_reset_otps.pop(email, None)
        raise ValueError("OTP has expired.")

    if reset_data["otp"] != otp:
        raise ValueError("Invalid OTP")

    user = db.query(User).filter(
        User.id == reset_data["user_id"]
    ).first()

    if not user:
        raise ValueError("User not found")

    user.password_hash = hash_password(new_password)

    password_reset_otps.pop(email, None)

    db.commit()