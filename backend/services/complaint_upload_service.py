import os
import uuid
from pathlib import Path

from fastapi import UploadFile
from sqlalchemy.orm import Session

from models.complaint import Complaint
from models.complaint_attachment import ComplaintAttachment


UPLOAD_DIR = Path("uploads/complaints")
MAX_FILE_SIZE = 5 * 1024 * 1024

ALLOWED_EXTENSIONS = {
    ".jpg",
    ".jpeg",
    ".png",
    ".webp",
}


def upload_complaint_image(
    db: Session,
    complaint_id: int,
    file: UploadFile,
) -> ComplaintAttachment:

    complaint = (
        db.query(Complaint)
        .filter(Complaint.id == complaint_id)
        .first()
    )

    if not complaint:
        raise ValueError("Complaint not found")

    if not file.filename:
        raise ValueError("File name is required")

    extension = Path(file.filename).suffix.lower()

    if extension not in ALLOWED_EXTENSIONS:
        raise ValueError(
            "Only JPG, JPEG, PNG, and WEBP images are allowed"
        )

    content_type = (file.content_type or "").lower()

    if not content_type.startswith("image/"):
        raise ValueError("Only image files are allowed")

    file_content = file.file.read()

    if len(file_content) > MAX_FILE_SIZE:
        raise ValueError("Maximum image size is 5 MB")

    UPLOAD_DIR.mkdir(
        parents=True,
        exist_ok=True,
    )

    unique_name = f"{uuid.uuid4().hex}{extension}"

    file_path = UPLOAD_DIR / unique_name

    with open(file_path, "wb") as output_file:
        output_file.write(file_content)

    attachment = ComplaintAttachment(
        complaint_id=complaint_id,
        file_name=file.filename,
        file_path=str(file_path),
    )

    db.add(attachment)
    db.commit()
    db.refresh(attachment)

    return attachment