from datetime import datetime

from pydantic import BaseModel, ConfigDict


class ServiceRequestCreate(BaseModel):
    service: str
    description: str


class ServiceRequestResponse(BaseModel):
    id: int
    user_id: int
    service: str
    description: str
    status: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)