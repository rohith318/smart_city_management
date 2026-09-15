from datetime import date

from pydantic import BaseModel, ConfigDict, Field, field_validator


class TransformerMaintenanceCreate(BaseModel):
    transformer_id: int = Field(gt=0)
    maintenance_date: date
    maintenance_type: str = Field(min_length=1, max_length=100)
    maintenance_cost: float = Field(ge=0)
    technician_name: str = Field(min_length=1, max_length=150)
    remarks: str | None = None

    @field_validator("maintenance_type", "technician_name")
    @classmethod
    def validate_required_text(cls, value: str) -> str:
        value = value.strip()

        if not value:
            raise ValueError("This field is required")

        return value


class TransformerMaintenanceUpdate(BaseModel):
    maintenance_date: date | None = None
    maintenance_type: str | None = Field(
        default=None,
        min_length=1,
        max_length=100
    )
    maintenance_cost: float | None = Field(
        default=None,
        ge=0
    )
    technician_name: str | None = Field(
        default=None,
        min_length=1,
        max_length=150
    )
    remarks: str | None = None

    @field_validator("maintenance_type", "technician_name")
    @classmethod
    def validate_optional_text(cls, value: str | None) -> str | None:
        if value is None:
            return value

        value = value.strip()

        if not value:
            raise ValueError("This field cannot be empty")

        return value


class TransformerMaintenanceResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    transformer_id: int
    maintenance_date: date
    maintenance_type: str
    maintenance_cost: float
    technician_name: str
    remarks: str | None