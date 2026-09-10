from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class WaterLeakReportCreate(BaseModel):
    zone_id: int = Field(
        gt=0,
    )

    location: str = Field(
        min_length=1,
        max_length=250,
    )

    description: str = Field(
        min_length=1,
    )


class WaterLeakReportUpdate(BaseModel):
    location: str | None = Field(
        default=None,
        min_length=1,
        max_length=250,
    )

    description: str | None = Field(
        default=None,
        min_length=1,
    )

    status: str | None = Field(
        default=None,
        max_length=30,
    )


class WaterLeakReportResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    zone_id: int
    reported_by: int
    location: str
    description: str
    status: str
    created_at: datetime