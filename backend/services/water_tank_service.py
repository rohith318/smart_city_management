from sqlalchemy.orm import Session

from models.water_tank import WaterTank
from schemas.water_tank import (
    WaterTankCreate,
    WaterTankUpdate,
)


ALLOWED_STATUSES = {
    "normal",
    "low",
    "critical",
    "maintenance",
}


def calculate_tank_status(
    capacity: float,
    current_level: float,
) -> str:

    if current_level <= 0:
        return "critical"

    percentage = (
        current_level / capacity
    ) * 100

    if percentage <= 20:
        return "critical"

    if percentage <= 40:
        return "low"

    return "normal"


def validate_tank_values(
    capacity: float,
    current_level: float,
):

    if capacity <= 0:
        raise ValueError(
            "Tank capacity must be greater than 0"
        )

    if current_level < 0:
        raise ValueError(
            "Current tank level cannot be negative"
        )

    if current_level > capacity:
        raise ValueError(
            "Current tank level cannot exceed tank capacity"
        )


def validate_status(status: str) -> str:

    status_value = status.strip().lower()

    if status_value not in ALLOWED_STATUSES:
        raise ValueError(
            "Invalid tank status. Allowed values: "
            "normal, low, critical, maintenance"
        )

    return status_value


def create_water_tank(
    db: Session,
    data: WaterTankCreate,
) -> WaterTank:

    tank_name = data.tank_name.strip()

    if not tank_name:
        raise ValueError(
            "Tank name is required"
        )

    validate_tank_values(
        capacity=data.capacity_liters,
        current_level=data.current_level,
    )

    status = validate_status(
        data.status
    )

    tank = WaterTank(
        tank_name=tank_name,
        location=(
            data.location.strip()
            if data.location
            else None
        ),
        capacity_liters=data.capacity_liters,
        current_level=data.current_level,
        status=status,
    )

    db.add(tank)
    db.commit()
    db.refresh(tank)

    return tank


def get_water_tanks(
    db: Session,
    search: str | None = None,
    status: str | None = None,
) -> list[WaterTank]:

    query = db.query(WaterTank)

    if search:
        search_value = f"%{search.strip()}%"

        query = query.filter(
            WaterTank.tank_name.ilike(search_value)
            | WaterTank.location.ilike(search_value)
        )

    if status:
        status_value = validate_status(
            status
        )

        query = query.filter(
            WaterTank.status == status_value
        )

    return (
        query
        .order_by(WaterTank.id.asc())
        .all()
    )


def get_water_tank(
    db: Session,
    tank_id: int,
) -> WaterTank | None:

    return (
        db.query(WaterTank)
        .filter(WaterTank.id == tank_id)
        .first()
    )


def update_water_tank(
    db: Session,
    tank_id: int,
    data: WaterTankUpdate,
) -> WaterTank | None:

    tank = get_water_tank(
        db=db,
        tank_id=tank_id,
    )

    if not tank:
        return None

    update_data = data.model_dump(
        exclude_unset=True
    )

    new_capacity = update_data.get(
        "capacity_liters",
        tank.capacity_liters,
    )

    new_level = update_data.get(
        "current_level",
        tank.current_level,
    )

    validate_tank_values(
        capacity=new_capacity,
        current_level=new_level,
    )

    if "tank_name" in update_data:
        tank_name = update_data[
            "tank_name"
        ].strip()

        if not tank_name:
            raise ValueError(
                "Tank name is required"
            )

        tank.tank_name = tank_name

    if "location" in update_data:
        tank.location = (
            update_data["location"].strip()
            if update_data["location"]
            else None
        )

    if "capacity_liters" in update_data:
        tank.capacity_liters = (
            new_capacity
        )

    if "current_level" in update_data:
        tank.current_level = new_level

    if "status" in update_data:
        tank.status = validate_status(
            update_data["status"]
        )

    db.commit()
    db.refresh(tank)

    return tank