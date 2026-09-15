from datetime import date

from sqlalchemy.orm import Session

from models.electricity_usage import ElectricityUsage
from schemas.electricity_usage import ElectricityUsageCreate


def create_electricity_usage(
    db: Session,
    data: ElectricityUsageCreate,
) -> ElectricityUsage:

    area_name = data.area_name.strip()

    if not area_name:
        raise ValueError(
            "Area name is required"
        )

    if data.units_consumed <= 0:
        raise ValueError(
            "Units consumed must be greater than 0"
        )

    if data.peak_load <= 0:
        raise ValueError(
            "Peak load must be greater than 0"
        )

    usage = ElectricityUsage(
        area_name=area_name,
        usage_date=data.usage_date,
        units_consumed=data.units_consumed,
        peak_load=data.peak_load,
    )

    db.add(usage)
    db.commit()
    db.refresh(usage)

    return usage


def get_electricity_usage(
    db: Session,
    usage_date: date | None = None,
    area_name: str | None = None,
) -> list[ElectricityUsage]:

    query = db.query(ElectricityUsage)

    if usage_date:
        query = query.filter(
            ElectricityUsage.usage_date
            == usage_date
        )

    if area_name:
        area_value = area_name.strip()

        if not area_value:
            raise ValueError(
                "Area name cannot be empty"
            )

        query = query.filter(
            ElectricityUsage.area_name.ilike(
                f"%{area_value}%"
            )
        )

    return (
        query
        .order_by(
            ElectricityUsage.usage_date.desc(),
            ElectricityUsage.id.desc(),
        )
        .all()
    )


def get_electricity_usage_by_area(
    db: Session,
    area_name: str,
) -> list[ElectricityUsage]:

    area_value = area_name.strip()

    if not area_value:
        raise ValueError(
            "Area name is required"
        )

    return (
        db.query(ElectricityUsage)
        .filter(
            ElectricityUsage.area_name.ilike(
                f"%{area_value}%"
            )
        )
        .order_by(
            ElectricityUsage.usage_date.desc(),
            ElectricityUsage.id.desc(),
        )
        .all()
    )