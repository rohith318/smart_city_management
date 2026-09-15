from datetime import date

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database.database import get_db
from schemas.electricity_usage import (
    ElectricityUsageCreate,
    ElectricityUsageResponse,
)
from services.electricity_usage_service import (
    create_electricity_usage,
    get_electricity_usage,
    get_electricity_usage_by_area,
)
from utils.dependencies import get_current_user_id


router = APIRouter(
    prefix="/electricity-usage",
    tags=["Electricity Usage"],
)


@router.post(
    "",
    response_model=ElectricityUsageResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_electricity_usage_endpoint(
    data: ElectricityUsageCreate,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(
        get_current_user_id
    ),
):
    try:
        return create_electricity_usage(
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
    response_model=list[ElectricityUsageResponse],
)
def list_electricity_usage(
    usage_date: date | None = None,
    area_name: str | None = None,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(
        get_current_user_id
    ),
):
    try:
        return get_electricity_usage(
            db=db,
            usage_date=usage_date,
            area_name=area_name,
        )

    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        )


@router.get(
    "/area/{name}",
    response_model=list[ElectricityUsageResponse],
)
def get_usage_by_area(
    name: str,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(
        get_current_user_id
    ),
):
    try:
        return get_electricity_usage_by_area(
            db=db,
            area_name=name,
        )

    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        )