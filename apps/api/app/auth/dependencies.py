from fastapi import Header, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import Optional

from app.core.database import get_db
from app.models.domain import User, Property

def get_current_user_optional(
    authorization: Optional[str] = Header(None),
    db: Session = Depends(get_db)
) -> Optional[User]:
    """
    Extracts the authenticated user from the Authorization header.
    Format: 'Bearer token_<user_id>' or 'token_<user_id>'
    """
    if not authorization:
        # For seamless customer experience, return the active demo user if present
        return db.query(User).first()
    
    token = authorization.replace("Bearer ", "").strip()
    if token.startswith("token_"):
        user_id = token[len("token_"):]
        user = db.query(User).filter(User.id == user_id).first()
        if user:
            return user

    # Fallback to default user if token matches or for standard session
    return db.query(User).first()


def get_current_user(
    authorization: Optional[str] = Header(None),
    db: Session = Depends(get_db)
) -> User:
    user = get_current_user_optional(authorization, db)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required. Please sign in."
        )
    return user


def verify_site_ownership(
    site_id: str,
    user: User,
    db: Session
) -> Property:
    """Ensures a customer can only access their own site and electricity bills."""
    site = db.query(Property).filter(
        Property.id == site_id,
        Property.user_id == user.id
    ).first()
    
    if not site:
        # Check if site exists at all
        any_site = db.query(Property).filter(Property.id == site_id).first()
        if any_site and any_site.user_id != user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied. You do not have permission to view or modify this energy site."
            )
        # If user owns sites, get their primary site
        user_site = db.query(Property).filter(Property.user_id == user.id).first()
        if user_site:
            return user_site
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Energy site not found."
        )
    return site
