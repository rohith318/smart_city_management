from datetime import datetime

from sqlalchemy.orm import Session

from models.complaint import Complaint
from models.complaint_status_history import ComplaintStatusHistory


ALLOWED_STATUSES = {
    "pending",
    "assigned",
    "in-progress",
    "resolved",
    "rejected",
}


def update_complaint_status(
    db: Session,
    complaint_id: int,
    new_status: str,
    remarks: str | None,
    updated_by: int,
) -> Complaint:

    new_status = new_status.lower().strip()

    if new_status not in ALLOWED_STATUSES:
        raise ValueError(
            "Invalid status. Allowed values: "
            "pending, assigned, in-progress, resolved, rejected"
        )

    complaint = (
        db.query(Complaint)
        .filter(Complaint.id == complaint_id)
        .first()
    )

    if not complaint:
        raise ValueError("Complaint not found")

    old_status = complaint.status

    complaint.status = new_status
    complaint.updated_at = datetime.utcnow()

    history = ComplaintStatusHistory(
        complaint_id=complaint.id,
        old_status=old_status,
        new_status=new_status,
        remarks=remarks,
        updated_by=updated_by,
    )

    db.add(history)
    db.commit()
    db.refresh(complaint)

    return complaint


def get_complaint_history(
    db: Session,
    complaint_id: int,
) -> list[ComplaintStatusHistory]:

    complaint = (
        db.query(Complaint)
        .filter(Complaint.id == complaint_id)
        .first()
    )

    if not complaint:
        raise ValueError("Complaint not found")

    return (
        db.query(ComplaintStatusHistory)
        .filter(
            ComplaintStatusHistory.complaint_id == complaint_id
        )
        .order_by(ComplaintStatusHistory.updated_at.asc())
        .all()
    )