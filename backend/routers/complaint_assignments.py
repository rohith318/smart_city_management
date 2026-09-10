from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database.database import get_db
from models.complaint_assignment import ComplaintAssignment
from schemas.complaint_status import ComplaintAssignmentCreate
from services.complaint_assignment_service import (
    assign_complaint,
    get_assigned_complaints,
)
from utils.dependencies import get_current_user_id


router = APIRouter(
    prefix="/complaints",
    tags=["Complaint Assignments"],
)


@router.post(
    "/assign",
    response_model=dict,
    status_code=status.HTTP_201_CREATED,
)
def assign_complaint_endpoint(
    data: ComplaintAssignmentCreate,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(get_current_user_id),
):
    try:
        assignment = assign_complaint(db, data)

        return {
            "message": "Complaint assigned successfully",
            "assignment_id": assignment.id,
            "complaint_id": assignment.complaint_id,
            "department_id": assignment.department_id,
            "assigned_to": assignment.assigned_to,
        }

    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        )


@router.get(
    "/assigned",
)
def assigned_complaints(
    db: Session = Depends(get_db),
    current_user_id: int = Depends(get_current_user_id),
):
    assignments = get_assigned_complaints(db)

    return [
        {
            "id": item.id,
            "complaint_id": item.complaint_id,
            "department_id": item.department_id,
            "assigned_to": item.assigned_to,
            "assigned_at": item.assigned_at,
        }
        for item in assignments
    ]