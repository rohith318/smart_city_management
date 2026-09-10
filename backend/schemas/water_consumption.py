from datetime import date

from pydantic import BaseModel, ConfigDict, Field


class WaterConsumptionCreate(BaseModel):
    zone_id: int = Field(
        gt=0,
    )

    consumption_date: date

    total_liters_consumed: float = Field(
        gt=0,
    )


class WaterConsumptionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    zone_id: int
    consumption_date: date
    total_liters_consumed: float