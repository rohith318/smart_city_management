from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database.database import get_db
from schemas.complaint_status import ComplaintStatusUpdate
from services.complaint_status_service import (
    get_complaint_history,
    update_complaint_status,
)
from utils.dependencies import get_current_user_id


router = APIRouter(
    prefix="/complaints",
    tags=["Complaint Status"],
)


@router.put("/status")
def update_status(
    data: ComplaintStatusUpdate,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(get_current_user_id),
):
    try:
        complaint = update_complaint_status(
            db=db,
            complaint_id=data.complaint_id,
            new_status=data.new_status,
            remarks=data.remarks,
            updated_by=current_user_id,
        )

        return {
            "message": "Complaint status updated successfully",
            "complaint_id": complaint.id,
            "status": complaint.status,
        }

    except ValueError as exc:
        raise HTTPException(
            status_code=400,
            detail=str(exc),
        )


@router.get("/history/{complaint_id}")
def complaint_history(
    complaint_id: int,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(get_current_user_id),
):
    try:
        history = get_complaint_history(
            db,
            complaint_id,
        )

        return [
            {
                "id": item.id,
                "complaint_id": item.complaint_id,
                "old_status": item.old_status,
                "new_status": item.new_status,
                "remarks": item.remarks,
                "updated_by": item.updated_by,
                "updated_at": item.updated_at,
            }
            for item in history
        ]

    except ValueError as exc:
        raise HTTPException(
            status_code=404,
            detail=str(exc),
        )