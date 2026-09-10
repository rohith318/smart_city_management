from datetime import date

from sqlalchemy.orm import Session

from models.water_consumption import WaterConsumption
from models.water_zone import WaterZone
from schemas.water_consumption import WaterConsumptionCreate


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


def create_water_consumption(
    db: Session,
    data: WaterConsumptionCreate,
) -> WaterConsumption:

    validate_zone(
        db=db,
        zone_id=data.zone_id,
    )

    if data.total_liters_consumed <= 0:
        raise ValueError(
            "Total liters consumed must be greater than 0"
        )

    consumption = WaterConsumption(
        zone_id=data.zone_id,
        consumption_date=data.consumption_date,
        total_liters_consumed=(
            data.total_liters_consumed
        ),
    )

    db.add(consumption)
    db.commit()
    db.refresh(consumption)

    return consumption


def get_water_consumption(
    db: Session,
    consumption_date: date | None = None,
) -> list[WaterConsumption]:

    query = db.query(WaterConsumption)

    if consumption_date:
        query = query.filter(
            WaterConsumption.consumption_date
            == consumption_date
        )

    return (
        query
        .order_by(
            WaterConsumption.consumption_date.desc(),
            WaterConsumption.id.desc(),
        )
        .all()
    )


def get_zone_water_consumption(
    db: Session,
    zone_id: int,
) -> list[WaterConsumption]:

    validate_zone(
        db=db,
        zone_id=zone_id,
    )

    return (
        db.query(WaterConsumption)
        .filter(
            WaterConsumption.zone_id
            == zone_id
        )
        .order_by(
            WaterConsumption.consumption_date.desc(),
            WaterConsumption.id.desc(),
        )
        .all()
    )