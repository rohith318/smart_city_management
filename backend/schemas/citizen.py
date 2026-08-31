from datetime import datetime

from pydantic import BaseModel, Field


class CitizenProfileBase(BaseModel):
    phone: str | None = Field(default=None, min_length=10, max_length=20)
    address: str | None = Field(default=None, min_length=1, max_length=255)
    city: str | None = Field(default=None, min_length=1, max_length=100)
    state: str | None = Field(default=None, min_length=1, max_length=100)
    pincode: str | None = Field(default=None, min_length=5, max_length=10)


class CitizenProfileResponse(CitizenProfileBase):
    id: int
    user_id: int
    created_at: datetime

    model_config = {"from_attributes": True}


class CitizenProfileUpdate(BaseModel):
    phone: str = Field(min_length=10, max_length=20)
    address: str = Field(min_length=1, max_length=255)
    city: str = Field(min_length=1, max_length=100)
    state: str = Field(min_length=1, max_length=100)
    pincode: str = Field(min_length=5, max_length=10)