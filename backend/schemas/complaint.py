from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class ComplaintCreate(BaseModel):
    complaint_type: str = Field(min_length=1, max_length=100)
    title: str = Field(min_length=1, max_length=200)
    description: str = Field(min_length=1)
    location: str = Field(min_length=1, max_length=255)
    priority: str = Field(default="medium", max_length=20)


class ComplaintUpdate(BaseModel):
    complaint_type: str | None = Field(default=None, max_length=100)
    title: str | None = Field(default=None, max_length=200)
    description: str | None = None
    location: str | None = Field(default=None, max_length=255)
    priority: str | None = Field(default=None, max_length=20)


class ComplaintAttachmentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    complaint_id: int
    file_name: str
    file_path: str
    uploaded_at: datetime


class ComplaintResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    complaint_number: str
    citizen_id: int
    complaint_type: str
    title: str
    description: str
    location: str
    priority: str
    status: str
    created_at: datetime
    updated_at: datetime
    attachments: list[ComplaintAttachmentResponse] = []