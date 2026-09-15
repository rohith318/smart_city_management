from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from database.database import get_db
from schemas.transformer_maintenance import (
    TransformerMaintenanceCreate,
    TransformerMaintenanceResponse,
    TransformerMaintenanceUpdate,
)
from services.transformer_maintenance_service import (
    create_maintenance,
    get_maintenance,
    update_maintenance,
)
from utils.dependencies import get_current_user_id


router = APIRouter(
    prefix="/transformer-maintenance",
    tags=["Transformer Maintenance"],
)


@router.post(
    "",
    response_model=TransformerMaintenanceResponse,
)
def create_transformer_maintenance(
    maintenance_data: TransformerMaintenanceCreate,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(get_current_user_id),
):
    return create_maintenance(
        db,
        maintenance_data,
    )


@router.get(
    "",
    response_model=list[TransformerMaintenanceResponse],
)
def get_transformer_maintenance(
    transformer_id: int | None = Query(
        default=None,
        gt=0,
    ),
    db: Session = Depends(get_db),
    current_user_id: int = Depends(get_current_user_id),
):
    return get_maintenance(
        db,
        transformer_id,
    )


@router.put(
    "/{maintenance_id}",
    response_model=TransformerMaintenanceResponse,
)
def update_transformer_maintenance(
    maintenance_id: int,
    maintenance_data: TransformerMaintenanceUpdate,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(get_current_user_id),
):
    return update_maintenance(
        db,
        maintenance_id,
        maintenance_data,
    )