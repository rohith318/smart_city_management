from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class WaterZoneCreate(BaseModel):
    zone_code: str = Field(
        min_length=1,
        max_length=50,
    )

    zone_name: str = Field(
        min_length=1,
        max_length=150,
    )

    area_name: str | None = Field(
        default=None,
        max_length=150,
    )

    population: int | None = Field(
        default=None,
        ge=0,
    )

    status: str = Field(
        default="active",
        max_length=20,
    )


class WaterZoneUpdate(BaseModel):
    zone_code: str | None = Field(
        default=None,
        min_length=1,
        max_length=50,
    )

    zone_name: str | None = Field(
        default=None,
        min_length=1,
        max_length=150,
    )

    area_name: str | None = Field(
        default=None,
        max_length=150,
    )

    population: int | None = Field(
        default=None,
        ge=0,
    )

    status: str | None = Field(
        default=None,
        max_length=20,
    )


class WaterZoneResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    zone_code: str
    zone_name: str
    area_name: str | None
    population: int | None
    status: str
    created_at: datetime