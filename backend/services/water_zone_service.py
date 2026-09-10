from sqlalchemy.orm import Session

from models.water_zone import WaterZone
from schemas.water_zone import WaterZoneCreate, WaterZoneUpdate


ALLOWED_STATUSES = {
    "active",
    "inactive",
}


def create_water_zone(
    db: Session,
    data: WaterZoneCreate,
) -> WaterZone:

    zone_code = data.zone_code.strip()
    zone_name = data.zone_name.strip()

    if not zone_code:
        raise ValueError("Zone code is required")

    if not zone_name:
        raise ValueError("Zone name is required")

    status = data.status.strip().lower()

    if status not in ALLOWED_STATUSES:
        raise ValueError(
            "Invalid status. Allowed values: active, inactive"
        )

    existing_zone = (
        db.query(WaterZone)
        .filter(WaterZone.zone_code == zone_code)
        .first()
    )

    if existing_zone:
        raise ValueError("Zone code already exists")

    zone = WaterZone(
        zone_code=zone_code,
        zone_name=zone_name,
        area_name=(
            data.area_name.strip()
            if data.area_name
            else None
        ),
        population=data.population,
        status=status,
    )

    db.add(zone)
    db.commit()
    db.refresh(zone)

    return zone


def get_water_zones(
    db: Session,
    search: str | None = None,
    status: str | None = None,
) -> list[WaterZone]:

    query = db.query(WaterZone)

    if search:
        search_value = f"%{search.strip()}%"

        query = query.filter(
            WaterZone.zone_name.ilike(search_value)
            | WaterZone.area_name.ilike(search_value)
            | WaterZone.zone_code.ilike(search_value)
        )

    if status:
        status_value = status.strip().lower()

        if status_value not in ALLOWED_STATUSES:
            raise ValueError(
                "Invalid status. Allowed values: active, inactive"
            )

        query = query.filter(
            WaterZone.status == status_value
        )

    return (
        query
        .order_by(WaterZone.id.asc())
        .all()
    )


def get_water_zone(
    db: Session,
    zone_id: int,
) -> WaterZone | None:

    return (
        db.query(WaterZone)
        .filter(WaterZone.id == zone_id)
        .first()
    )


def update_water_zone(
    db: Session,
    zone_id: int,
    data: WaterZoneUpdate,
) -> WaterZone | None:

    zone = get_water_zone(db, zone_id)

    if not zone:
        return None

    update_data = data.model_dump(
        exclude_unset=True
    )

    if "zone_code" in update_data:
        zone_code = update_data["zone_code"].strip()

        if not zone_code:
            raise ValueError("Zone code is required")

        existing_zone = (
            db.query(WaterZone)
            .filter(
                WaterZone.zone_code == zone_code,
                WaterZone.id != zone_id,
            )
            .first()
        )

        if existing_zone:
            raise ValueError("Zone code already exists")

        zone.zone_code = zone_code

    if "zone_name" in update_data:
        zone_name = update_data["zone_name"].strip()

        if not zone_name:
            raise ValueError("Zone name is required")

        zone.zone_name = zone_name

    if "area_name" in update_data:
        zone.area_name = (
            update_data["area_name"].strip()
            if update_data["area_name"]
            else None
        )

    if "population" in update_data:
        zone.population = update_data["population"]

    if "status" in update_data:
        status = update_data["status"].strip().lower()

        if status not in ALLOWED_STATUSES:
            raise ValueError(
                "Invalid status. Allowed values: active, inactive"
            )

        zone.status = status

    db.commit()
    db.refresh(zone)

    return zone


def delete_water_zone(
    db: Session,
    zone_id: int,
) -> bool:

    zone = get_water_zone(db, zone_id)

    if not zone:
        return False

    db.delete(zone)
    db.commit()

    return True