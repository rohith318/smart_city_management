from fastapi import APIRouter, Depends, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session
from fastapi import HTTPException

from database.database import get_db
from schemas.service_request import (
    ServiceRequestCreate,
    ServiceRequestResponse,
)
from services.service_request_service import (
    create_service_request,
    get_user_service_requests,
)
from utils.jwt import verify_access_token


router = APIRouter(
    prefix="/service-requests",
    tags=["Service Requests"],
)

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


@router.post(
    "",
    response_model=ServiceRequestResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_request(
    data: ServiceRequestCreate,
    db: Session = Depends(get_db),
    user_id: int = Depends(get_current_user_id),
):
    return create_service_request(
        db,
        user_id,
        data,
    )


@router.get(
    "",
    response_model=list[ServiceRequestResponse],
)
def get_my_requests(
    db: Session = Depends(get_db),
    user_id: int = Depends(get_current_user_id),
):
    return get_user_service_requests(
        db,
        user_id,
    )