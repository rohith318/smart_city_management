from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database.database import get_db
from schemas.power_outage import (
    PowerOutageCreate,
    PowerOutageResponse,
    PowerOutageUpdate,
)
from services.power_outage_service import (
    calculate_outage_duration,
    create_power_outage,
    get_power_outage,
    get_power_outages,
    update_power_outage,
)
from utils.dependencies import get_current_user_id


router = APIRouter(
    prefix="/power-outages",
    tags=["Power Outages"],
)


@router.post(
    "",
    response_model=PowerOutageResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_power_outage_endpoint(
    data: PowerOutageCreate,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(
        get_current_user_id
    ),
):
    try:
        return create_power_outage(
            db=db,
            data=data,
        )

    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        )


@router.get(
    "",
    response_model=list[PowerOutageResponse],
)
def list_power_outages(
    search: str | None = None,
    status: str | None = None,
    area_name: str | None = None,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(
        get_current_user_id
    ),
):
    try:
        return get_power_outages(
            db=db,
            search=search,
            status=status,
            area_name=area_name,
        )

    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        )


@router.get(
    "/{outage_id}",
)
def get_power_outage_endpoint(
    outage_id: int,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(
        get_current_user_id
    ),
):
    outage = get_power_outage(
        db=db,
        outage_id=outage_id,
    )

    if not outage:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Power outage not found",
        )

    return {
        "id": outage.id,
        "outage_number": outage.outage_number,
        "area_name": outage.area_name,
        "outage_reason": outage.outage_reason,
        "outage_start_time": outage.outage_start_time,
        "outage_end_time": outage.outage_end_time,
        "status": outage.status,
        "created_at": outage.created_at,
        "duration_minutes": calculate_outage_duration(
            outage
        ),
    }


@router.put(
    "/{outage_id}",
    response_model=PowerOutageResponse,
)
def update_power_outage_endpoint(
    outage_id: int,
    data: PowerOutageUpdate,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(
        get_current_user_id
    ),
):
    try:
        outage = update_power_outage(
            db=db,
            outage_id=outage_id,
            data=data,
        )

        if not outage:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Power outage not found",
            )

        return outage

    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        )