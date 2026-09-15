from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator


ALLOWED_STATUSES = {
    "ongoing",
    "resolved",
    "cancelled",
}


class PowerOutageCreate(BaseModel):
    outage_number: str = Field(
        min_length=1,
        max_length=50,
    )

    area_name: str = Field(
        min_length=1,
        max_length=150,
    )

    outage_reason: str = Field(
        min_length=1,
    )

    outage_start_time: datetime

    outage_end_time: datetime | None = None

    status: str = Field(
        default="ongoing",
        max_length=30,
    )

    @field_validator(
        "outage_number",
        "area_name",
        "outage_reason",
    )
    @classmethod
    def validate_required_text(cls, value: str) -> str:
        value = value.strip()

        if not value:
            raise ValueError("This field is required")

        return value

    @field_validator("status")
    @classmethod
    def validate_status(cls, value: str) -> str:
        value = value.strip().lower()

        if value not in ALLOWED_STATUSES:
            raise ValueError(
                "Invalid status. Allowed values: "
                "ongoing, resolved, cancelled"
            )

        return value


class PowerOutageUpdate(BaseModel):
    outage_number: str | None = Field(
        default=None,
        min_length=1,
        max_length=50,
    )

    area_name: str | None = Field(
        default=None,
        min_length=1,
        max_length=150,
    )

    outage_reason: str | None = Field(
        default=None,
        min_length=1,
    )

    outage_start_time: datetime | None = None

    outage_end_time: datetime | None = None

    status: str | None = Field(
        default=None,
        max_length=30,
    )

    @field_validator(
        "outage_number",
        "area_name",
        "outage_reason",
    )
    @classmethod
    def validate_optional_text(
        cls,
        value: str | None,
    ) -> str | None:
        if value is None:
            return None

        value = value.strip()

        if not value:
            raise ValueError("This field cannot be empty")

        return value

    @field_validator("status")
    @classmethod
    def validate_status(
        cls,
        value: str | None,
    ) -> str | None:
        if value is None:
            return None

        value = value.strip().lower()

        if value not in ALLOWED_STATUSES:
            raise ValueError(
                "Invalid status. Allowed values: "
                "ongoing, resolved, cancelled"
            )

        return value


class PowerOutageResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    outage_number: str
    area_name: str
    outage_reason: str
    outage_start_time: datetime
    outage_end_time: datetime | None
    status: str
    created_at: datetime