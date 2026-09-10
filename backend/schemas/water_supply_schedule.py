from datetime import date, time

from pydantic import BaseModel, ConfigDict, Field, model_validator


class WaterSupplyScheduleCreate(BaseModel):
    zone_id: int = Field(
        gt=0,
    )

    supply_date: date

    start_time: time

    end_time: time

    supply_status: str = Field(
        default="scheduled",
        max_length=30,
    )

    @model_validator(mode="after")
    def validate_times(self):
        if self.start_time >= self.end_time:
            raise ValueError(
                "Start time must be before end time"
            )

        return self


class WaterSupplyScheduleUpdate(BaseModel):
    zone_id: int | None = Field(
        default=None,
        gt=0,
    )

    supply_date: date | None = None

    start_time: time | None = None

    end_time: time | None = None

    supply_status: str | None = Field(
        default=None,
        max_length=30,
    )


class WaterSupplyScheduleResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    zone_id: int
    supply_date: date
    start_time: time
    end_time: time
    supply_status: str