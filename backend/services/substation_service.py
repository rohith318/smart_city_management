from sqlalchemy.orm import Session

from models.substation import Substation
from schemas.substation import SubstationCreate, SubstationUpdate


ALLOWED_STATUSES = {
    "active",
    "inactive",
}


def create_substation(
    db: Session,
    data: SubstationCreate,
) -> Substation:

    substation_code = data.substation_code.strip()
    substation_name = data.substation_name.strip()

    if not substation_code:
        raise ValueError("Substation code is required")

    if not substation_name:
        raise ValueError("Substation name is required")

    if data.capacity_mw <= 0:
        raise ValueError("Capacity must be greater than 0")

    status = data.status.strip().lower()

    if status not in ALLOWED_STATUSES:
        raise ValueError(
            "Invalid status. Allowed values: active, inactive"
        )

    existing_substation = (
        db.query(Substation)
        .filter(
            Substation.substation_code == substation_code
        )
        .first()
    )

    if existing_substation:
        raise ValueError(
            "Substation code already exists"
        )

    substation = Substation(
        substation_code=substation_code,
        substation_name=substation_name,
        location=(
            data.location.strip()
            if data.location
            else None
        ),
        capacity_mw=data.capacity_mw,
        status=status,
    )

    db.add(substation)
    db.commit()
    db.refresh(substation)

    return substation


def get_substations(
    db: Session,
    search: str | None = None,
    status: str | None = None,
) -> list[Substation]:

    query = db.query(Substation)

    if search:
        search_value = f"%{search.strip()}%"

        query = query.filter(
            Substation.substation_name.ilike(search_value)
            | Substation.location.ilike(search_value)
            | Substation.substation_code.ilike(search_value)
        )

    if status:
        status_value = status.strip().lower()

        if status_value not in ALLOWED_STATUSES:
            raise ValueError(
                "Invalid status. Allowed values: active, inactive"
            )

        query = query.filter(
            Substation.status == status_value
        )

    return (
        query
        .order_by(Substation.id.asc())
        .all()
    )


def get_substation(
    db: Session,
    substation_id: int,
) -> Substation | None:

    return (
        db.query(Substation)
        .filter(Substation.id == substation_id)
        .first()
    )


def update_substation(
    db: Session,
    substation_id: int,
    data: SubstationUpdate,
) -> Substation | None:

    substation = get_substation(
        db=db,
        substation_id=substation_id,
    )

    if not substation:
        return None

    update_data = data.model_dump(
        exclude_unset=True
    )

    if "substation_code" in update_data:
        substation_code = (
            update_data["substation_code"].strip()
        )

        if not substation_code:
            raise ValueError(
                "Substation code is required"
            )

        existing_substation = (
            db.query(Substation)
            .filter(
                Substation.substation_code
                == substation_code,
                Substation.id != substation_id,
            )
            .first()
        )

        if existing_substation:
            raise ValueError(
                "Substation code already exists"
            )

        substation.substation_code = substation_code

    if "substation_name" in update_data:
        substation_name = (
            update_data["substation_name"].strip()
        )

        if not substation_name:
            raise ValueError(
                "Substation name is required"
            )

        substation.substation_name = substation_name

    if "location" in update_data:
        substation.location = (
            update_data["location"].strip()
            if update_data["location"]
            else None
        )

    if "capacity_mw" in update_data:
        capacity_mw = update_data["capacity_mw"]

        if capacity_mw <= 0:
            raise ValueError(
                "Capacity must be greater than 0"
            )

        substation.capacity_mw = capacity_mw

    if "status" in update_data:
        status = (
            update_data["status"].strip().lower()
        )

        if status not in ALLOWED_STATUSES:
            raise ValueError(
                "Invalid status. Allowed values: active, inactive"
            )

        substation.status = status

    db.commit()
    db.refresh(substation)

    return substation


def delete_substation(
    db: Session,
    substation_id: int,
) -> bool:

    substation = get_substation(
        db=db,
        substation_id=substation_id,
    )

    if not substation:
        return False

    db.delete(substation)
    db.commit()

    return True