from pydantic import BaseModel, Field


class ComplaintStatusUpdate(BaseModel):
    complaint_id: int
    new_status: str = Field(min_length=1, max_length=30)
    remarks: str | None = None


class ComplaintAssignmentCreate(BaseModel):
    complaint_id: int
    department_id: int
    assigned_to: int | None = None