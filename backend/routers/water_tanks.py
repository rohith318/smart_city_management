from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database.database import get_db
from schemas.water_tank import (
    WaterTankCreate,
    WaterTankResponse,
    WaterTankUpdate,
)
from services.water_tank_service import (
    create_water_tank,
    get_water_tank,
    get_water_tanks,
    update_water_tank,
)
from utils.dependencies import get_current_user_id


router = APIRouter(
    prefix="/water-tanks",
    tags=["Water Tanks"],
)


@router.post(
    "",
    response_model=WaterTankResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_tank(
    data: WaterTankCreate,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(
        get_current_user_id
    ),
):
    try:
        return create_water_tank(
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
    response_model=list[WaterTankResponse],
)
def list_tanks(
    search: str | None = None,
    status: str | None = None,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(
        get_current_user_id
    ),
):
    try:
        return get_water_tanks(
            db=db,
            search=search,
            status=status,
        )

    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        )


@router.get(
    "/{tank_id}",
    response_model=WaterTankResponse,
)
def get_tank(
    tank_id: int,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(
        get_current_user_id
    ),
):
    tank = get_water_tank(
        db=db,
        tank_id=tank_id,
    )

    if not tank:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Water tank not found",
        )

    return tank


@router.put(
    "/{tank_id}",
    response_model=WaterTankResponse,
)
def update_tank(
    tank_id: int,
    data: WaterTankUpdate,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(
        get_current_user_id
    ),
):
    try:
        tank = update_water_tank(
            db=db,
            tank_id=tank_id,
            data=data,
        )

        if not tank:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Water tank not found",
            )

        return tank

    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        )