from pydantic import BaseModel, ConfigDict, Field


class DepartmentCreate(BaseModel):
    department_name: str = Field(min_length=1, max_length=150)
    department_head: str | None = Field(default=None, max_length=100)
    contact_number: str | None = Field(default=None, max_length=20)


class DepartmentUpdate(BaseModel):
    department_name: str | None = Field(default=None, max_length=150)
    department_head: str | None = Field(default=None, max_length=100)
    contact_number: str | None = Field(default=None, max_length=20)


class DepartmentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    department_name: str
    department_head: str | None
    contact_number: str | None