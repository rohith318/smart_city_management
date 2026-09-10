from pydantic import BaseModel, ConfigDict, Field


class WaterTankCreate(BaseModel):
    tank_name: str = Field(
        min_length=1,
        max_length=150,
    )

    location: str | None = Field(
        default=None,
        max_length=200,
    )

    capacity_liters: float = Field(
        gt=0,
    )

    current_level: float = Field(
        default=0,
        ge=0,
    )

    status: str = Field(
        default="normal",
        max_length=30,
    )


class WaterTankUpdate(BaseModel):
    tank_name: str | None = Field(
        default=None,
        min_length=1,
        max_length=150,
    )

    location: str | None = Field(
        default=None,
        max_length=200,
    )

    capacity_liters: float | None = Field(
        default=None,
        gt=0,
    )

    current_level: float | None = Field(
        default=None,
        ge=0,
    )

    status: str | None = Field(
        default=None,
        max_length=30,
    )


class WaterTankResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    tank_name: str
    location: str | None
    capacity_liters: float
    current_level: float
    status: str