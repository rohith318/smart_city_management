from sqlalchemy import Integer, String
from sqlalchemy.orm import Mapped, mapped_column

from database.database import Base


class Department(Base):
    __tablename__ = "departments"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        index=True,
    )

    department_name: Mapped[str] = mapped_column(
        String(150),
        unique=True,
        nullable=False,
    )

    department_head: Mapped[str | None] = mapped_column(
        String(100),
        nullable=True,
    )

    contact_number: Mapped[str | None] = mapped_column(
        String(20),
        nullable=True,
    )