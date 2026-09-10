from datetime import date

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database.database import get_db
from schemas.water_consumption import (
    WaterConsumptionCreate,
    WaterConsumptionResponse,
)
from services.water_consumption_service import (
    create_water_consumption,
    get_water_consumption,
    get_zone_water_consumption,
)
from utils.dependencies import get_current_user_id


router = APIRouter(
    prefix="/water-consumption",
    tags=["Water Consumption"],
)


@router.post(
    "",
    response_model=WaterConsumptionResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_consumption(
    data: WaterConsumptionCreate,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(
        get_current_user_id
    ),
):
    try:
        return create_water_consumption(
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
    response_model=list[WaterConsumptionResponse],
)
def list_consumption(
    consumption_date: date | None = None,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(
        get_current_user_id
    ),
):
    try:
        return get_water_consumption(
            db=db,
            consumption_date=consumption_date,
        )

    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        )


@router.get(
    "/zone/{zone_id}",
    response_model=list[WaterConsumptionResponse],
)
def list_zone_consumption(
    zone_id: int,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(
        get_current_user_id
    ),
):
    try:
        return get_zone_water_consumption(
            db=db,
            zone_id=zone_id,
        )

    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        )