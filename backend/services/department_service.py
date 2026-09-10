from sqlalchemy.orm import Session

from models.department import Department
from schemas.department import DepartmentCreate, DepartmentUpdate


def create_department(
    db: Session,
    data: DepartmentCreate,
) -> Department:
    existing = (
        db.query(Department)
        .filter(Department.department_name == data.department_name)
        .first()
    )

    if existing:
        raise ValueError("Department already exists")

    department = Department(
        department_name=data.department_name,
        department_head=data.department_head,
        contact_number=data.contact_number,
    )

    db.add(department)
    db.commit()
    db.refresh(department)

    return department


def get_departments(db: Session) -> list[Department]:
    return (
        db.query(Department)
        .order_by(Department.id.asc())
        .all()
    )


def update_department(
    db: Session,
    department_id: int,
    data: DepartmentUpdate,
) -> Department | None:
    department = (
        db.query(Department)
        .filter(Department.id == department_id)
        .first()
    )

    if not department:
        return None

    update_data = data.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        setattr(department, field, value)

    db.commit()
    db.refresh(department)

    return department