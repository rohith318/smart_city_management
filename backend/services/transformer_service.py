from sqlalchemy.orm import Session

from models.substation import Substation
from models.transformer import Transformer
from schemas.transformer import (
    TransformerCreate,
    TransformerUpdate,
)


ALLOWED_STATUSES = {
    "active",
    "inactive",
    "maintenance",
    "fault",
}


def create_transformer(
    db: Session,
    data: TransformerCreate,
) -> Transformer:

    transformer_code = data.transformer_code.strip()

    if not transformer_code:
        raise ValueError("Transformer code is required")

    if data.capacity_kva <= 0:
        raise ValueError("Capacity must be greater than 0")

    status = data.status.strip().lower()

    if status not in ALLOWED_STATUSES:
        raise ValueError(
            "Invalid status. Allowed values: "
            "active, inactive, maintenance, fault"
        )

    substation = (
        db.query(Substation)
        .filter(Substation.id == data.substation_id)
        .first()
    )

    if not substation:
        raise ValueError("Substation not found")

    existing_transformer = (
        db.query(Transformer)
        .filter(
            Transformer.transformer_code
            == transformer_code
        )
        .first()
    )

    if existing_transformer:
        raise ValueError(
            "Transformer code already exists"
        )

    transformer = Transformer(
        transformer_code=transformer_code,
        substation_id=data.substation_id,
        location=(
            data.location.strip()
            if data.location
            else None
        ),
        capacity_kva=data.capacity_kva,
        installation_date=data.installation_date,
        status=status,
    )

    db.add(transformer)
    db.commit()
    db.refresh(transformer)

    return transformer


def get_transformers(
    db: Session,
    search: str | None = None,
    status: str | None = None,
    substation_id: int | None = None,
) -> list[Transformer]:

    query = db.query(Transformer)

    if search:
        search_value = f"%{search.strip()}%"

        query = query.filter(
            Transformer.transformer_code.ilike(
                search_value
            )
            | Transformer.location.ilike(
                search_value
            )
        )

    if status:
        status_value = status.strip().lower()

        if status_value not in ALLOWED_STATUSES:
            raise ValueError(
                "Invalid status. Allowed values: "
                "active, inactive, maintenance, fault"
            )

        query = query.filter(
            Transformer.status == status_value
        )

    if substation_id is not None:
        if substation_id <= 0:
            raise ValueError(
                "Substation ID must be greater than 0"
            )

        query = query.filter(
            Transformer.substation_id == substation_id
        )

    return (
        query
        .order_by(Transformer.id.asc())
        .all()
    )


def get_transformer(
    db: Session,
    transformer_id: int,
) -> Transformer | None:

    return (
        db.query(Transformer)
        .filter(Transformer.id == transformer_id)
        .first()
    )


def update_transformer(
    db: Session,
    transformer_id: int,
    data: TransformerUpdate,
) -> Transformer | None:

    transformer = get_transformer(
        db=db,
        transformer_id=transformer_id,
    )

    if not transformer:
        return None

    update_data = data.model_dump(
        exclude_unset=True
    )

    if "transformer_code" in update_data:
        transformer_code = (
            update_data["transformer_code"].strip()
        )

        if not transformer_code:
            raise ValueError(
                "Transformer code is required"
            )

        existing_transformer = (
            db.query(Transformer)
            .filter(
                Transformer.transformer_code
                == transformer_code,
                Transformer.id != transformer_id,
            )
            .first()
        )

        if existing_transformer:
            raise ValueError(
                "Transformer code already exists"
            )

        transformer.transformer_code = transformer_code

    if "substation_id" in update_data:
        substation_id = update_data["substation_id"]

        substation = (
            db.query(Substation)
            .filter(Substation.id == substation_id)
            .first()
        )

        if not substation:
            raise ValueError(
                "Substation not found"
            )

        transformer.substation_id = substation_id

    if "location" in update_data:
        transformer.location = (
            update_data["location"].strip()
            if update_data["location"]
            else None
        )

    if "capacity_kva" in update_data:
        capacity_kva = update_data["capacity_kva"]

        if capacity_kva <= 0:
            raise ValueError(
                "Capacity must be greater than 0"
            )

        transformer.capacity_kva = capacity_kva

    if "installation_date" in update_data:
        transformer.installation_date = (
            update_data["installation_date"]
        )

    if "status" in update_data:
        status = (
            update_data["status"].strip().lower()
        )

        if status not in ALLOWED_STATUSES:
            raise ValueError(
                "Invalid status. Allowed values: "
                "active, inactive, maintenance, fault"
            )

        transformer.status = status

    db.commit()
    db.refresh(transformer)

    return transformer