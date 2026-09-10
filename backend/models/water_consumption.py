from datetime import date

from sqlalchemy import Date, Float, ForeignKey, Integer
from sqlalchemy.orm import Mapped, mapped_column

from database.database import Base


class WaterConsumption(Base):
    __tablename__ = "water_consumption"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        index=True,
    )

    zone_id: Mapped[int] = mapped_column(
        ForeignKey("water_zones.id"),
        nullable=False,
        index=True,
    )

    consumption_date: Mapped[date] = mapped_column(
        Date,
        nullable=False,
        index=True,
    )

    total_liters_consumed: Mapped[float] = mapped_column(
        Float,
        nullable=False,
    )