from datetime import date

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database.database import get_db
from schemas.water_supply_schedule import (
    WaterSupplyScheduleCreate,
    WaterSupplyScheduleResponse,
    WaterSupplyScheduleUpdate,
)
from services.water_supply_schedule_service import (
    create_water_supply_schedule,
    get_water_supply_schedules,
    update_water_supply_schedule,
)
from utils.dependencies import get_current_user_id


router = APIRouter(
    prefix="/water-schedules",
    tags=["Water Supply Schedules"],
)


@router.post(
    "",
    response_model=WaterSupplyScheduleResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_schedule(
    data: WaterSupplyScheduleCreate,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(get_current_user_id),
):
    try:
        return create_water_supply_schedule(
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
    response_model=list[WaterSupplyScheduleResponse],
)
def list_schedules(
    supply_date: date | None = None,
    zone_id: int | None = None,
    supply_status: str | None = None,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(get_current_user_id),
):
    try:
        return get_water_supply_schedules(
            db=db,
            supply_date=supply_date,
            zone_id=zone_id,
            supply_status=supply_status,
        )

    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        )


@router.put(
    "/{schedule_id}",
    response_model=WaterSupplyScheduleResponse,
)
def update_schedule(
    schedule_id: int,
    data: WaterSupplyScheduleUpdate,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(get_current_user_id),
):
    try:
        schedule = update_water_supply_schedule(
            db=db,
            schedule_id=schedule_id,
            data=data,
        )

        if not schedule:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Water supply schedule not found",
            )

        return schedule

    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        )