from sqlalchemy.orm import Session

from models.service_request import ServiceRequest
from schemas.service_request import ServiceRequestCreate


def create_service_request(
    db: Session,
    user_id: int,
    data: ServiceRequestCreate,
):
    request = ServiceRequest(
        user_id=user_id,
        service=data.service,
        description=data.description,
        status="pending",
    )

    db.add(request)
    db.commit()
    db.refresh(request)

    return request


def get_user_service_requests(
    db: Session,
    user_id: int,
):
    return (
        db.query(ServiceRequest)
        .filter(ServiceRequest.user_id == user_id)
        .order_by(ServiceRequest.created_at.desc())
        .all()
    )