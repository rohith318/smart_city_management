from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from database.database import get_db
from models.user import User

from schemas.auth import (
    LoginRequest,
    RegisterRequest,
    TokenResponse,
)

from schemas.password_reset import (
    ForgotPasswordRequest,
    ForgotPasswordResponse,
    VerifyOTPRequest,
    ResetPasswordRequest,
)

from schemas.user import UserResponse

from services.auth_service import (
    login_user,
    register_user,
    request_password_reset_otp,
    verify_password_reset_otp,
    reset_user_password,
)

from utils.jwt import verify_access_token


router = APIRouter(
    prefix="/auth",
    tags=["Authentication"],
)

security = HTTPBearer()


# =========================================================
# REGISTER
# =========================================================

@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
)
def register(
    data: RegisterRequest,
    db: Session = Depends(get_db),
):
    try:
        return register_user(db, data)

    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        )


# =========================================================
# LOGIN
# =========================================================

@router.post(
    "/login",
    response_model=TokenResponse,
)
def login(
    data: LoginRequest,
    db: Session = Depends(get_db),
):
    try:
        token = login_user(db, data)

        return TokenResponse(
            access_token=token,
        )

    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=str(exc),
            headers={
                "WWW-Authenticate": "Bearer"
            },
        )


# =========================================================
# PROFILE
# =========================================================

@router.get(
    "/profile",
    response_model=UserResponse,
)
def profile(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db),
):
    payload = verify_access_token(
        credentials.credentials
    )

    if not payload or not payload.get("sub"):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={
                "WWW-Authenticate": "Bearer"
            },
        )

    user = (
        db.query(User)
        .filter(
            User.id == int(payload["sub"])
        )
        .first()
    )

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found",
        )

    return user


# =========================================================
# FORGOT PASSWORD - SEND OTP
# =========================================================

@router.post(
    "/forgot-password",
    response_model=ForgotPasswordResponse,
)
def forgot_password(
    data: ForgotPasswordRequest,
    db: Session = Depends(get_db),
):
    try:
        request_password_reset_otp(
            db,
            data.email,
        )

        return ForgotPasswordResponse(
            message="If the email exists, a 6-digit OTP has been sent.",
        )

    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(exc),
        )


# =========================================================
# VERIFY OTP
# =========================================================

@router.post(
    "/verify-otp",
    response_model=ForgotPasswordResponse,
)
def verify_otp(
    data: VerifyOTPRequest,
    db: Session = Depends(get_db),
):
    try:
        verify_password_reset_otp(
            db,
            data.email,
            data.otp,
        )

        return ForgotPasswordResponse(
            message="OTP verified successfully.",
        )

    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        )


# =========================================================
# RESET PASSWORD
# =========================================================

@router.post(
    "/reset-password",
    response_model=ForgotPasswordResponse,
)
def reset_password(
    data: ResetPasswordRequest,
    db: Session = Depends(get_db),
):
    try:
        reset_user_password(
            db,
            data.email,
            data.otp,
            data.new_password,
        )

        return ForgotPasswordResponse(
            message="Password reset successfully.",
        )

    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        )

