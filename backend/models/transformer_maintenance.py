from datetime import date

from sqlalchemy import Date, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from database.database import Base


class TransformerMaintenance(Base):
    __tablename__ = "transformer_maintenance"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        index=True
    )

    transformer_id: Mapped[int] = mapped_column(
        ForeignKey("transformers.id"),
        nullable=False,
        index=True
    )

    maintenance_date: Mapped[date] = mapped_column(
        Date,
        nullable=False,
        index=True
    )

    maintenance_type: Mapped[str] = mapped_column(
        String(100),
        nullable=False
    )

    maintenance_cost: Mapped[float] = mapped_column(
        Float,
        nullable=False
    )

    technician_name: Mapped[str] = mapped_column(
        String(150),
        nullable=False
    )

    remarks: Mapped[str | None] = mapped_column(
        Text,
        nullable=True
    )