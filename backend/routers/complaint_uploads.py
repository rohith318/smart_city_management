from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy.orm import Session

from database.database import get_db
from services.complaint_upload_service import upload_complaint_image
from utils.dependencies import get_current_user_id


router = APIRouter(
    prefix="/complaints",
    tags=["Complaint Uploads"],
)


@router.post("/upload")
def upload_complaint_file(
    complaint_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user_id: int = Depends(get_current_user_id),
):
    try:
        attachment = upload_complaint_image(
            db=db,
            complaint_id=complaint_id,
            file=file,
        )

        return {
            "message": "Complaint image uploaded successfully",
            "attachment_id": attachment.id,
            "complaint_id": attachment.complaint_id,
            "file_name": attachment.file_name,
            "file_path": attachment.file_path,
            "uploaded_at": attachment.uploaded_at,
        }

    except ValueError as exc:
        raise HTTPException(
            status_code=400,
            detail=str(exc),
        )