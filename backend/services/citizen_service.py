from sqlalchemy.orm import Session

from models.citizen_profile import CitizenProfile
from schemas.citizen import CitizenProfileUpdate


def get_citizen_profile(db: Session, user_id: int):
    return (
        db.query(CitizenProfile)
        .filter(CitizenProfile.user_id == user_id)
        .first()
    )


def update_citizen_profile(
    db: Session,
    user_id: int,
    data: CitizenProfileUpdate,
):
    profile = get_citizen_profile(db, user_id)

    if not profile:
        return None

    profile.phone = data.phone
    profile.address = data.address
    profile.city = data.city
    profile.state = data.state
    profile.pincode = data.pincode

    db.commit()
    db.refresh(profile)

    return profile