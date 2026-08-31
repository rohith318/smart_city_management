from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from database.database import get_db
from models.citizen_profile import CitizenProfile
from schemas.citizen import CitizenProfileResponse, CitizenProfileUpdate
from services.citizen_service import update_citizen_profile
from utils.jwt import verify_access_token

router = APIRouter(prefix="/citizens", tags=["Citizens"])

security = HTTPBearer()


def get_current_user_id(
    credentials: HTTPAuthorizationCredentials = Depends(security),
) -> int:
    payload = verify_access_token(credentials.credentials)

    if not payload or not payload.get("sub"):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )

    return int(payload["sub"])


@router.get(
    "",
    response_model=list[CitizenProfileResponse],
)
def get_citizens(
    db: Session = Depends(get_db),
    user_id: int = Depends(get_current_user_id),
):
    return db.query(CitizenProfile).all()


@router.get(
    "/{id}",
    response_model=CitizenProfileResponse,
)
def get_citizen(
    id: int,
    db: Session = Depends(get_db),
    user_id: int = Depends(get_current_user_id),
):
    profile = (
        db.query(CitizenProfile)
        .filter(CitizenProfile.user_id == id)
        .first()
    )

    if not profile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Citizen profile not found",
        )

    return profile


@router.put(
    "/{id}",
    response_model=CitizenProfileResponse,
)
def update_citizen(
    id: int,
    data: CitizenProfileUpdate,
    db: Session = Depends(get_db),
    user_id: int = Depends(get_current_user_id),
):
    profile = (
        db.query(CitizenProfile)
        .filter(CitizenProfile.user_id == id)
        .first()
    )

    if not profile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Citizen profile not found",
        )

    updated_profile = update_citizen_profile(
        db,
        profile.user_id,
        data,
    )

    return updated_profile