from datetime import datetime

from sqlalchemy.orm import Session

from models.user import User

from models.complaint import Complaint
from models.complaint_status_history import ComplaintStatusHistory
from schemas.complaint import ComplaintCreate, ComplaintUpdate


def generate_complaint_number(db: Session) -> str:
    last_complaint = (
        db.query(Complaint)
        .order_by(Complaint.id.desc())
        .first()
    )

    next_id = (last_complaint.id + 1) if last_complaint else 1

    return f"CMP-{datetime.utcnow().strftime('%Y%m%d')}-{next_id:04d}"


def create_complaint(
    db: Session,
    data: ComplaintCreate,
    citizen_id: int,
) -> Complaint:

    complaint = Complaint(
        complaint_number=generate_complaint_number(db),
        citizen_id=citizen_id,
        complaint_type=data.complaint_type,
        title=data.title,
        description=data.description,
        location=data.location,
        priority=data.priority,
        status="pending",
    )

    db.add(complaint)
    db.commit()
    db.refresh(complaint)

    history = ComplaintStatusHistory(
        complaint_id=complaint.id,
        old_status=None,
        new_status="pending",
        remarks="Complaint created",
        updated_by=citizen_id,
    )

    db.add(history)
    db.commit()

    return complaint


def get_all_complaints(db: Session) -> list[Complaint]:
    return (
        db.query(Complaint)
        .order_by(Complaint.created_at.desc())
        .all()
    )


def get_complaint(
    db: Session,
    complaint_id: int,
) -> Complaint | None:
    return (
        db.query(Complaint)
        .filter(Complaint.id == complaint_id)
        .first()
    )


def update_complaint(
    db: Session,
    complaint_id: int,
    data: ComplaintUpdate,
) -> Complaint | None:

    complaint = get_complaint(db, complaint_id)

    if not complaint:
        return None

    update_data = data.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        setattr(complaint, field, value)

    complaint.updated_at = datetime.utcnow()

    db.commit()
    db.refresh(complaint)

    return complaint


def delete_complaint(
    db: Session,
    complaint_id: int,
) -> bool:

    complaint = get_complaint(db, complaint_id)

    if not complaint:
        return False

    db.delete(complaint)
    db.commit()

    return True

def search_complaints(
    db: Session,
    search: str | None = None,
    status: str | None = None,
    priority: str | None = None,
) -> list[Complaint]:

    query = (
        db.query(Complaint)
        .join(
            User,
            Complaint.citizen_id == User.id,
        )
    )

    if search:
        search_value = f"%{search.strip()}%"

        query = query.filter(
            Complaint.complaint_number.ilike(search_value)
            | Complaint.complaint_type.ilike(search_value)
            | Complaint.title.ilike(search_value)
            | Complaint.description.ilike(search_value)
            | User.full_name.ilike(search_value)
        )

    if status:
        query = query.filter(
            Complaint.status == status.lower().strip()
        )

    if priority:
        query = query.filter(
            Complaint.priority == priority.lower().strip()
        )

    return (
        query
        .order_by(Complaint.created_at.desc())
        .all()
    )