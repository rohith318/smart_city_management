from datetime import date

from pydantic import BaseModel, ConfigDict, Field


class TransformerCreate(BaseModel):
    transformer_code: str = Field(
        min_length=1,
        max_length=50,
    )

    substation_id: int = Field(
        gt=0,
    )

    location: str | None = Field(
        default=None,
        max_length=200,
    )

    capacity_kva: float = Field(
        gt=0,
    )

    installation_date: date | None = None

    status: str = Field(
        default="active",
        max_length=30,
    )


class TransformerUpdate(BaseModel):
    transformer_code: str | None = Field(
        default=None,
        min_length=1,
        max_length=50,
    )

    substation_id: int | None = Field(
        default=None,
        gt=0,
    )

    location: str | None = Field(
        default=None,
        max_length=200,
    )

    capacity_kva: float | None = Field(
        default=None,
        gt=0,
    )

    installation_date: date | None = None

    status: str | None = Field(
        default=None,
        max_length=30,
    )


class TransformerResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    transformer_code: str
    substation_id: int
    location: str | None
    capacity_kva: float
    installation_date: date | None
    status: str