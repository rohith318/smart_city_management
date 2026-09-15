from datetime import datetime

from sqlalchemy import DateTime, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from database.database import Base


class PowerOutage(Base):
    __tablename__ = "power_outages"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        index=True,
    )

    outage_number: Mapped[str] = mapped_column(
        String(50),
        unique=True,
        nullable=False,
        index=True,
    )

    area_name: Mapped[str] = mapped_column(
        String(150),
        nullable=False,
        index=True,
    )

    outage_reason: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )

    outage_start_time: Mapped[datetime] = mapped_column(
        DateTime,
        nullable=False,
    )

    outage_end_time: Mapped[datetime | None] = mapped_column(
        DateTime,
        nullable=True,
    )

    status: Mapped[str] = mapped_column(
        String(30),
        nullable=False,
        default="ongoing",
        index=True,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        nullable=False,
        default=datetime.utcnow,
    )