from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class SubstationCreate(BaseModel):
    substation_code: str = Field(
        min_length=1,
        max_length=50,
    )

    substation_name: str = Field(
        min_length=1,
        max_length=150,
    )

    location: str | None = Field(
        default=None,
        max_length=200,
    )

    capacity_mw: float = Field(
        gt=0,
    )

    status: str = Field(
        default="active",
        max_length=20,
    )


class SubstationUpdate(BaseModel):
    substation_code: str | None = Field(
        default=None,
        min_length=1,
        max_length=50,
    )

    substation_name: str | None = Field(
        default=None,
        min_length=1,
        max_length=150,
    )

    location: str | None = Field(
        default=None,
        max_length=200,
    )

    capacity_mw: float | None = Field(
        default=None,
        gt=0,
    )

    status: str | None = Field(
        default=None,
        max_length=20,
    )


class SubstationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    substation_code: str
    substation_name: str
    location: str | None
    capacity_mw: float
    status: str
    created_at: datetime