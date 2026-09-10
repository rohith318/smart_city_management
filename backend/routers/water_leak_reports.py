from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database.database import get_db
from schemas.water_leak_report import (
    WaterLeakReportCreate,
    WaterLeakReportResponse,
    WaterLeakReportUpdate,
)
from services.water_leak_report_service import (
    create_water_leak_report,
    get_water_leak_reports,
    update_water_leak_report,
)
from utils.dependencies import get_current_user_id


router = APIRouter(
    prefix="/water-leak-reports",
    tags=["Water Leak Reports"],
)


@router.post(
    "",
    response_model=WaterLeakReportResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_leak_report(
    data: WaterLeakReportCreate,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(
        get_current_user_id
    ),
):
    try:
        return create_water_leak_report(
            db=db,
            data=data,
            reported_by=current_user_id,
        )

    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        )


@router.get(
    "",
    response_model=list[WaterLeakReportResponse],
)
def list_leak_reports(
    search: str | None = None,
    status: str | None = None,
    zone_id: int | None = None,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(
        get_current_user_id
    ),
):
    try:
        return get_water_leak_reports(
            db=db,
            search=search,
            status=status,
            zone_id=zone_id,
        )

    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        )


@router.put(
    "/{report_id}",
    response_model=WaterLeakReportResponse,
)
def update_leak_report(
    report_id: int,
    data: WaterLeakReportUpdate,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(
        get_current_user_id
    ),
):
    try:
        report = update_water_leak_report(
            db=db,
            report_id=report_id,
            data=data,
        )

        if not report:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Water leakage report not found",
            )

        return report

    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        )