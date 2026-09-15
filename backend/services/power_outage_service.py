from datetime import datetime

from sqlalchemy.orm import Session

from models.power_outage import PowerOutage
from schemas.power_outage import (
    ALLOWED_STATUSES,
    PowerOutageCreate,
    PowerOutageUpdate,
)


def calculate_outage_duration(
    outage: PowerOutage,
) -> float | None:
    """
    Return outage duration in minutes.

    For an ongoing outage, calculate duration
    from the start time until now.
    """

    end_time = (
        outage.outage_end_time
        if outage.outage_end_time
        else datetime.utcnow()
    )

    duration = (
        end_time - outage.outage_start_time
    ).total_seconds() / 60

    return round(max(duration, 0), 2)


def create_power_outage(
    db: Session,
    data: PowerOutageCreate,
) -> PowerOutage:

    outage_number = data.outage_number.strip()
    area_name = data.area_name.strip()
    outage_reason = data.outage_reason.strip()

    if not area_name:
        raise ValueError(
            "Area name is required"
        )

    if not outage_reason:
        raise ValueError(
            "Outage reason is required"
        )

    if data.outage_end_time:
        if (
            data.outage_end_time
            < data.outage_start_time
        ):
            raise ValueError(
                "Outage end time cannot be before "
                "outage start time"
            )

    existing_outage = (
        db.query(PowerOutage)
        .filter(
            PowerOutage.outage_number
            == outage_number
        )
        .first()
    )

    if existing_outage:
        raise ValueError(
            "Outage number already exists"
        )

    outage = PowerOutage(
        outage_number=outage_number,
        area_name=area_name,
        outage_reason=outage_reason,
        outage_start_time=data.outage_start_time,
        outage_end_time=data.outage_end_time,
        status=data.status,
    )

    db.add(outage)
    db.commit()
    db.refresh(outage)

    return outage


def get_power_outages(
    db: Session,
    search: str | None = None,
    status: str | None = None,
    area_name: str | None = None,
) -> list[PowerOutage]:

    query = db.query(PowerOutage)

    if search:
        search_value = f"%{search.strip()}%"

        query = query.filter(
            PowerOutage.outage_number.ilike(
                search_value
            )
            | PowerOutage.area_name.ilike(
                search_value
            )
            | PowerOutage.outage_reason.ilike(
                search_value
            )
        )

    if area_name:
        query = query.filter(
            PowerOutage.area_name.ilike(
                f"%{area_name.strip()}%"
            )
        )

    if status:
        status_value = status.strip().lower()

        if status_value not in ALLOWED_STATUSES:
            raise ValueError(
                "Invalid status. Allowed values: "
                "ongoing, resolved, cancelled"
            )

        query = query.filter(
            PowerOutage.status == status_value
        )

    return (
        query
        .order_by(
            PowerOutage.created_at.desc()
        )
        .all()
    )


def get_power_outage(
    db: Session,
    outage_id: int,
) -> PowerOutage | None:

    return (
        db.query(PowerOutage)
        .filter(PowerOutage.id == outage_id)
        .first()
    )


def update_power_outage(
    db: Session,
    outage_id: int,
    data: PowerOutageUpdate,
) -> PowerOutage | None:

    outage = get_power_outage(
        db=db,
        outage_id=outage_id,
    )

    if not outage:
        return None

    update_data = data.model_dump(
        exclude_unset=True
    )

    if "outage_number" in update_data:
        outage_number = (
            update_data["outage_number"].strip()
        )

        if not outage_number:
            raise ValueError(
                "Outage number is required"
            )

        existing_outage = (
            db.query(PowerOutage)
            .filter(
                PowerOutage.outage_number
                == outage_number,
                PowerOutage.id != outage_id,
            )
            .first()
        )

        if existing_outage:
            raise ValueError(
                "Outage number already exists"
            )

        outage.outage_number = outage_number

    if "area_name" in update_data:
        area_name = (
            update_data["area_name"].strip()
        )

        if not area_name:
            raise ValueError(
                "Area name is required"
            )

        outage.area_name = area_name

    if "outage_reason" in update_data:
        outage_reason = (
            update_data["outage_reason"].strip()
        )

        if not outage_reason:
            raise ValueError(
                "Outage reason is required"
            )

        outage.outage_reason = outage_reason

    if "outage_start_time" in update_data:
        outage.outage_start_time = (
            update_data["outage_start_time"]
        )

    if "outage_end_time" in update_data:
        outage.outage_end_time = (
            update_data["outage_end_time"]
        )

    if "status" in update_data:
        outage.status = (
            update_data["status"]
        )

    if (
        outage.outage_end_time
        and outage.outage_end_time
        < outage.outage_start_time
    ):
        raise ValueError(
            "Outage end time cannot be before "
            "outage start time"
        )

    db.commit()
    db.refresh(outage)

    return outage