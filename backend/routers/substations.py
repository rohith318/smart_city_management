from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database.database import get_db
from schemas.substation import (
    SubstationCreate,
    SubstationResponse,
    SubstationUpdate,
)
from services.substation_service import (
    create_substation,
    delete_substation,
    get_substation,
    get_substations,
    update_substation,
)
from utils.dependencies import get_current_user_id


router = APIRouter(
    prefix="/substations",
    tags=["Substations"],
)


@router.post(
    "",
    response_model=SubstationResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_substation_endpoint(
    data: SubstationCreate,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(get_current_user_id),
):
    try:
        return create_substation(
            db=db,
            data=data,
        )

    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        )


@router.get(
    "",
    response_model=list[SubstationResponse],
)
def list_substations(
    search: str | None = None,
    status: str | None = None,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(get_current_user_id),
):
    try:
        return get_substations(
            db=db,
            search=search,
            status=status,
        )

    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        )


@router.get(
    "/{substation_id}",
    response_model=SubstationResponse,
)
def get_substation_endpoint(
    substation_id: int,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(get_current_user_id),
):
    substation = get_substation(
        db=db,
        substation_id=substation_id,
    )

    if not substation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Substation not found",
        )

    return substation


@router.put(
    "/{substation_id}",
    response_model=SubstationResponse,
)
def update_substation_endpoint(
    substation_id: int,
    data: SubstationUpdate,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(get_current_user_id),
):
    try:
        substation = update_substation(
            db=db,
            substation_id=substation_id,
            data=data,
        )

        if not substation:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Substation not found",
            )

        return substation

    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        )


@router.delete(
    "/{substation_id}",
)
def delete_substation_endpoint(
    substation_id: int,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(get_current_user_id),
):
    deleted = delete_substation(
        db=db,
        substation_id=substation_id,
    )

    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Substation not found",
        )

    return {
        "message": "Substation deleted successfully",
    }