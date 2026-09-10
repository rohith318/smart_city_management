from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database.database import get_db
from schemas.water_zone import (
    WaterZoneCreate,
    WaterZoneResponse,
    WaterZoneUpdate,
)
from services.water_zone_service import (
    create_water_zone,
    delete_water_zone,
    get_water_zone,
    get_water_zones,
    update_water_zone,
)
from utils.dependencies import get_current_user_id


router = APIRouter(
    prefix="/water-zones",
    tags=["Water Zones"],
)


@router.post(
    "",
    response_model=WaterZoneResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_water_zone_endpoint(
    data: WaterZoneCreate,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(get_current_user_id),
):
    try:
        return create_water_zone(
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
    response_model=list[WaterZoneResponse],
)
def list_water_zones(
    search: str | None = None,
    status: str | None = None,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(get_current_user_id),
):
    try:
        return get_water_zones(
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
    "/{zone_id}",
    response_model=WaterZoneResponse,
)
def get_water_zone_endpoint(
    zone_id: int,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(get_current_user_id),
):
    zone = get_water_zone(
        db=db,
        zone_id=zone_id,
    )

    if not zone:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Water zone not found",
        )

    return zone


@router.put(
    "/{zone_id}",
    response_model=WaterZoneResponse,
)
def update_water_zone_endpoint(
    zone_id: int,
    data: WaterZoneUpdate,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(get_current_user_id),
):
    try:
        zone = update_water_zone(
            db=db,
            zone_id=zone_id,
            data=data,
        )

        if not zone:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Water zone not found",
            )

        return zone

    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        )


@router.delete(
    "/{zone_id}",
)
def delete_water_zone_endpoint(
    zone_id: int,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(get_current_user_id),
):
    deleted = delete_water_zone(
        db=db,
        zone_id=zone_id,
    )

    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Water zone not found",
        )

    return {
        "message": "Water zone deleted successfully",
    }