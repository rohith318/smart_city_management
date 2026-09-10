from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database.database import get_db
from schemas.complaint import (
    ComplaintCreate,
    ComplaintResponse,
    ComplaintUpdate,
)
from services.complaint_service import (
    create_complaint,
    delete_complaint,
    get_all_complaints,
    get_complaint,
    search_complaints,
    update_complaint,
)
from utils.dependencies import get_current_user_id


router = APIRouter(
    prefix="/complaints",
    tags=["Complaints"],
)


@router.post(
    "",
    response_model=ComplaintResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_complaint_endpoint(
    data: ComplaintCreate,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(get_current_user_id),
):
    return create_complaint(
        db=db,
        data=data,
        citizen_id=current_user_id,
    )


@router.get(
    "",
    response_model=list[ComplaintResponse],
)
def list_complaints(
    search: str | None = None,
    status: str | None = None,
    priority: str | None = None,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(get_current_user_id),
):
    return search_complaints(
        db=db,
        search=search,
        status=status,
        priority=priority,
    )


@router.get(
    "/{complaint_id}",
    response_model=ComplaintResponse,
)
def get_complaint_endpoint(
    complaint_id: int,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(get_current_user_id),
):
    complaint = get_complaint(db, complaint_id)

    if not complaint:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Complaint not found",
        )

    return complaint


@router.put(
    "/{complaint_id}",
    response_model=ComplaintResponse,
)
def update_complaint_endpoint(
    complaint_id: int,
    data: ComplaintUpdate,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(get_current_user_id),
):
    complaint = update_complaint(
        db=db,
        complaint_id=complaint_id,
        data=data,
    )

    if not complaint:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Complaint not found",
        )

    return complaint


@router.delete(
    "/{complaint_id}",
)
def delete_complaint_endpoint(
    complaint_id: int,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(get_current_user_id),
):
    deleted = delete_complaint(db, complaint_id)

    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Complaint not found",
        )

    return {
        "message": "Complaint deleted successfully",
    }