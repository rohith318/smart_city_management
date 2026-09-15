from datetime import date

from fastapi import HTTPException
from sqlalchemy.orm import Session

from models.transformer import Transformer
from models.transformer_maintenance import TransformerMaintenance
from schemas.transformer_maintenance import (
    TransformerMaintenanceCreate,
    TransformerMaintenanceUpdate,
)


def create_maintenance(
    db: Session,
    maintenance_data: TransformerMaintenanceCreate,
):
    transformer = (
        db.query(Transformer)
        .filter(Transformer.id == maintenance_data.transformer_id)
        .first()
    )

    if not transformer:
        raise HTTPException(
            status_code=404,
            detail="Transformer not found",
        )

    maintenance = TransformerMaintenance(
        transformer_id=maintenance_data.transformer_id,
        maintenance_date=maintenance_data.maintenance_date,
        maintenance_type=maintenance_data.maintenance_type,
        maintenance_cost=maintenance_data.maintenance_cost,
        technician_name=maintenance_data.technician_name,
        remarks=maintenance_data.remarks,
    )

    db.add(maintenance)
    db.commit()
    db.refresh(maintenance)

    return maintenance


def get_maintenance(
    db: Session,
    transformer_id: int | None = None,
):
    query = db.query(TransformerMaintenance)

    if transformer_id is not None:
        query = query.filter(
            TransformerMaintenance.transformer_id == transformer_id
        )

    return query.order_by(
        TransformerMaintenance.maintenance_date.desc()
    ).all()


def update_maintenance(
    db: Session,
    maintenance_id: int,
    maintenance_data: TransformerMaintenanceUpdate,
):
    maintenance = (
        db.query(TransformerMaintenance)
        .filter(TransformerMaintenance.id == maintenance_id)
        .first()
    )

    if not maintenance:
        raise HTTPException(
            status_code=404,
            detail="Maintenance record not found",
        )

    update_data = maintenance_data.model_dump(
        exclude_unset=True
    )

    for field, value in update_data.items():
        setattr(maintenance, field, value)

    db.commit()
    db.refresh(maintenance)

    return maintenance