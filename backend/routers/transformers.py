from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database.database import get_db
from schemas.transformer import (
    TransformerCreate,
    TransformerResponse,
    TransformerUpdate,
)
from services.transformer_service import (
    create_transformer,
    get_transformer,
    get_transformers,
    update_transformer,
)
from utils.dependencies import get_current_user_id


router = APIRouter(
    prefix="/transformers",
    tags=["Transformers"],
)


@router.post(
    "",
    response_model=TransformerResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_transformer_endpoint(
    data: TransformerCreate,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(
        get_current_user_id
    ),
):
    try:
        return create_transformer(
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
    response_model=list[TransformerResponse],
)
def list_transformers(
    search: str | None = None,
    status: str | None = None,
    substation_id: int | None = None,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(
        get_current_user_id
    ),
):
    try:
        return get_transformers(
            db=db,
            search=search,
            status=status,
            substation_id=substation_id,
        )

    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        )


@router.get(
    "/{transformer_id}",
    response_model=TransformerResponse,
)
def get_transformer_endpoint(
    transformer_id: int,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(
        get_current_user_id
    ),
):
    transformer = get_transformer(
        db=db,
        transformer_id=transformer_id,
    )

    if not transformer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Transformer not found",
        )

    return transformer


@router.put(
    "/{transformer_id}",
    response_model=TransformerResponse,
)
def update_transformer_endpoint(
    transformer_id: int,
    data: TransformerUpdate,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(
        get_current_user_id
    ),
):
    try:
        transformer = update_transformer(
            db=db,
            transformer_id=transformer_id,
            data=data,
        )

        if not transformer:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Transformer not found",
            )

        return transformer

    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        )