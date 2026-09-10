from datetime import date

from sqlalchemy.orm import Session

from models.water_supply_schedule import WaterSupplySchedule
from models.water_zone import WaterZone
from schemas.water_supply_schedule import (
    WaterSupplyScheduleCreate,
    WaterSupplyScheduleUpdate,
)


ALLOWED_STATUSES = {
    "scheduled",
    "in-progress",
    "completed",
    "cancelled",
}


def validate_zone(
    db: Session,
    zone_id: int,
) -> WaterZone:

    zone = (
        db.query(WaterZone)
        .filter(WaterZone.id == zone_id)
        .first()
    )

    if not zone:
        raise ValueError("Water zone not found")

    if zone.status != "active":
        raise ValueError(
            "Cannot create a schedule for an inactive water zone"
        )

    return zone


def validate_status(status: str) -> str:

    status_value = status.strip().lower()

    if status_value not in ALLOWED_STATUSES:
        raise ValueError(
            "Invalid supply status. Allowed values: "
            "scheduled, in-progress, completed, cancelled"
        )

    return status_value


def create_water_supply_schedule(
    db: Session,
    data: WaterSupplyScheduleCreate,
) -> WaterSupplySchedule:

    validate_zone(
        db=db,
        zone_id=data.zone_id,
    )

    supply_status = validate_status(
        data.supply_status
    )

    schedule = WaterSupplySchedule(
        zone_id=data.zone_id,
        supply_date=data.supply_date,
        start_time=data.start_time,
        end_time=data.end_time,
        supply_status=supply_status,
    )

    db.add(schedule)
    db.commit()
    db.refresh(schedule)

    return schedule


def get_water_supply_schedules(
    db: Session,
    supply_date: date | None = None,
    zone_id: int | None = None,
    supply_status: str | None = None,
) -> list[WaterSupplySchedule]:

    query = db.query(WaterSupplySchedule)

    if supply_date:
        query = query.filter(
            WaterSupplySchedule.supply_date == supply_date
        )

    if zone_id:
        query = query.filter(
            WaterSupplySchedule.zone_id == zone_id
        )

    if supply_status:
        status_value = validate_status(
            supply_status
        )

        query = query.filter(
            WaterSupplySchedule.supply_status
            == status_value
        )

    return (
        query
        .order_by(
            WaterSupplySchedule.supply_date.asc(),
            WaterSupplySchedule.start_time.asc(),
        )
        .all()
    )


def get_water_supply_schedule(
    db: Session,
    schedule_id: int,
) -> WaterSupplySchedule | None:

    return (
        db.query(WaterSupplySchedule)
        .filter(
            WaterSupplySchedule.id == schedule_id
        )
        .first()
    )


def update_water_supply_schedule(
    db: Session,
    schedule_id: int,
    data: WaterSupplyScheduleUpdate,
) -> WaterSupplySchedule | None:

    schedule = get_water_supply_schedule(
        db=db,
        schedule_id=schedule_id,
    )

    if not schedule:
        return None

    update_data = data.model_dump(
        exclude_unset=True
    )

    new_zone_id = update_data.get(
        "zone_id",
        schedule.zone_id,
    )

    if new_zone_id != schedule.zone_id:
        validate_zone(
            db=db,
            zone_id=new_zone_id,
        )

        schedule.zone_id = new_zone_id

    if "supply_date" in update_data:
        schedule.supply_date = update_data[
            "supply_date"
        ]

    new_start_time = update_data.get(
        "start_time",
        schedule.start_time,
    )

    new_end_time = update_data.get(
        "end_time",
        schedule.end_time,
    )

    if new_start_time >= new_end_time:
        raise ValueError(
            "Start time must be before end time"
        )

    schedule.start_time = new_start_time
    schedule.end_time = new_end_time

    if "supply_status" in update_data:
        schedule.supply_status = validate_status(
            update_data["supply_status"]
        )

    db.commit()
    db.refresh(schedule)

    return schedule