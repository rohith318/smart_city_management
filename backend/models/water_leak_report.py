from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from database.database import Base


class WaterLeakReport(Base):
    __tablename__ = "water_leak_reports"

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

    reported_by: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        index=True,
    )

    location: Mapped[str] = mapped_column(
        String(250),
        nullable=False,
    )

    description: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )

    status: Mapped[str] = mapped_column(
        String(30),
        nullable=False,
        default="pending",
        index=True,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        nullable=False,
        default=datetime.utcnow,
    )