from sqlalchemy.orm import Session

from models.complaint import Complaint
from models.complaint_assignment import ComplaintAssignment
from models.department import Department
from schemas.complaint_status import ComplaintAssignmentCreate


def assign_complaint(
    db: Session,
    data: ComplaintAssignmentCreate,
) -> ComplaintAssignment:

    complaint = (
        db.query(Complaint)
        .filter(Complaint.id == data.complaint_id)
        .first()
    )

    if not complaint:
        raise ValueError("Complaint not found")

    department = (
        db.query(Department)
        .filter(Department.id == data.department_id)
        .first()
    )

    if not department:
        raise ValueError("Department not found")

    assignment = ComplaintAssignment(
        complaint_id=data.complaint_id,
        department_id=data.department_id,
        assigned_to=data.assigned_to,
    )

    complaint.status = "assigned"

    db.add(assignment)
    db.commit()
    db.refresh(assignment)

    return assignment


def get_assigned_complaints(
    db: Session,
) -> list[ComplaintAssignment]:

    return (
        db.query(ComplaintAssignment)
        .order_by(ComplaintAssignment.assigned_at.desc())
        .all()
    )