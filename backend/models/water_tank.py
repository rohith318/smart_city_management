from sqlalchemy import Float, Integer, String
from sqlalchemy.orm import Mapped, mapped_column

from database.database import Base


class WaterTank(Base):
    __tablename__ = "water_tanks"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        index=True,
    )

    tank_name: Mapped[str] = mapped_column(
        String(150),
        nullable=False,
        index=True,
    )

    location: Mapped[str | None] = mapped_column(
        String(200),
        nullable=True,
    )

    capacity_liters: Mapped[float] = mapped_column(
        Float,
        nullable=False,
    )

    current_level: Mapped[float] = mapped_column(
        Float,
        nullable=False,
        default=0,
    )

    status: Mapped[str] = mapped_column(
        String(30),
        nullable=False,
        default="normal",
        index=True,
    )