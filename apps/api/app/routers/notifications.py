from fastapi import APIRouter, Depends, HTTPException
from typing import Optional, List, Dict, Any
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.domain import Notification, Property

router = APIRouter(prefix="/api/v1/notifications", tags=["notifications"])


@router.get("")
def list_notifications(site_id: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(Notification)
    if site_id:
        query = query.filter(Notification.property_id == site_id)
    notes = query.order_by(Notification.created_at.desc()).all()

    items = [
        {
            "id": n.id,
            "title": n.title,
            "message": n.message,
            "category": n.category,
            "severity": n.severity,
            "is_read": n.is_read,
            "created_at": n.created_at.isoformat() if n.created_at else None
        }
        for n in notes
    ]

    unread_count = len([n for n in items if not n["is_read"]])

    return {
        "notifications": items,
        "unread_count": unread_count
    }


@router.put("/{notification_id}/read")
def mark_as_read(notification_id: str, db: Session = Depends(get_db)):
    note = db.query(Notification).filter(Notification.id == notification_id).first()
    if not note:
        raise HTTPException(status_code=404, detail="Notification not found.")
    note.is_read = True
    db.commit()
    return {"success": True, "id": notification_id}


@router.post("/mark-all-read")
def mark_all_read(db: Session = Depends(get_db)):
    db.query(Notification).update({Notification.is_read: True})
    db.commit()
    return {"success": True}
