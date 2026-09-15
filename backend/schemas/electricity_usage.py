from datetime import date, datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator


class ElectricityUsageCreate(BaseModel):
    area_name: str = Field(
        min_length=1,
        max_length=150,
    )

    usage_date: date

    units_consumed: float = Field(
        gt=0,
    )

    peak_load: float = Field(
        gt=0,
    )

    @field_validator("area_name")
    @classmethod
    def validate_area_name(cls, value: str) -> str:
        value = value.strip()

        if not value:
            raise ValueError(
                "Area name is required"
            )

        return value


class ElectricityUsageResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    area_name: str
    usage_date: date
    units_consumed: float
    peak_load: float
    recorded_at: datetime