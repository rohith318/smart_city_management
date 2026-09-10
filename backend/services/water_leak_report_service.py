from sqlalchemy.orm import Session

from models.water_leak_report import WaterLeakReport
from models.water_zone import WaterZone
from schemas.water_leak_report import (
    WaterLeakReportCreate,
    WaterLeakReportUpdate,
)


ALLOWED_STATUSES = {
    "pending",
    "in-progress",
    "resolved",
    "rejected",
}


def validate_status(status: str) -> str:

    status_value = status.strip().lower()

    if status_value not in ALLOWED_STATUSES:
        raise ValueError(
            "Invalid leakage status. Allowed values: "
            "pending, in-progress, resolved, rejected"
        )

    return status_value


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
        raise ValueError(
            "Water zone not found"
        )

    return zone


def create_water_leak_report(
    db: Session,
    data: WaterLeakReportCreate,
    reported_by: int,
) -> WaterLeakReport:

    location = data.location.strip()
    description = data.description.strip()

    if not location:
        raise ValueError(
            "Leak location is required"
        )

    if not description:
        raise ValueError(
            "Leak description is required"
        )

    validate_zone(
        db=db,
        zone_id=data.zone_id,
    )

    report = WaterLeakReport(
        zone_id=data.zone_id,
        reported_by=reported_by,
        location=location,
        description=description,
        status="pending",
    )

    db.add(report)
    db.commit()
    db.refresh(report)

    return report


def get_water_leak_reports(
    db: Session,
    search: str | None = None,
    status: str | None = None,
    zone_id: int | None = None,
) -> list[WaterLeakReport]:

    query = db.query(WaterLeakReport)

    if search:
        search_value = f"%{search.strip()}%"

        query = query.filter(
            WaterLeakReport.location.ilike(
                search_value
            )
            | WaterLeakReport.description.ilike(
                search_value
            )
        )

    if status:
        status_value = validate_status(
            status
        )

        query = query.filter(
            WaterLeakReport.status
            == status_value
        )

    if zone_id:
        query = query.filter(
            WaterLeakReport.zone_id
            == zone_id
        )

    return (
        query
        .order_by(
            WaterLeakReport.created_at.desc()
        )
        .all()
    )


def get_water_leak_report(
    db: Session,
    report_id: int,
) -> WaterLeakReport | None:

    return (
        db.query(WaterLeakReport)
        .filter(
            WaterLeakReport.id == report_id
        )
        .first()
    )


def update_water_leak_report(
    db: Session,
    report_id: int,
    data: WaterLeakReportUpdate,
) -> WaterLeakReport | None:

    report = get_water_leak_report(
        db=db,
        report_id=report_id,
    )

    if not report:
        return None

    update_data = data.model_dump(
        exclude_unset=True
    )

    if "location" in update_data:
        location = update_data[
            "location"
        ].strip()

        if not location:
            raise ValueError(
                "Leak location is required"
            )

        report.location = location

    if "description" in update_data:
        description = update_data[
            "description"
        ].strip()

        if not description:
            raise ValueError(
                "Leak description is required"
            )

        report.description = description

    if "status" in update_data:
        report.status = validate_status(
            update_data["status"]
        )

    db.commit()
    db.refresh(report)

    return report