"""Role-scoped Notification APIs and Admin reminder trigger."""

from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import desc, func, select
from sqlalchemy.orm import Session

from app.auth import get_current_user, require_admin
from app.database import get_db
from app.models import Notification, User, UserRole
from app.services.notification_service import run_due_and_overdue_reminders

router = APIRouter(prefix="/api/notifications", tags=["Notifications"])


def _scope_query(user: User):
    q = select(Notification)
    if user.role == UserRole.ADMIN:
        return q
    if user.role == UserRole.WARDEN:
        return q.where(
            (Notification.user_id == user.id)
            | (
                (Notification.hostel_id == user.assigned_hostel_id)
                & (Notification.student_id.is_(None))
            )
        )
    # Student: strictly personal notifications only
    student_id = user.student_profile.id if user.student_profile else -1
    return q.where(
        (Notification.user_id == user.id) | (Notification.student_id == student_id)
    )


@router.get("")
def list_notifications(
    unread_only: bool = Query(default=False),
    limit: int = Query(default=30, ge=1, le=100),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    q = _scope_query(user)
    if unread_only:
        q = q.where(Notification.is_read == False)
    rows = db.execute(q.order_by(desc(Notification.created_at), desc(Notification.id)).limit(limit)).scalars().all()
    unread_cnt = db.execute(
        select(func.count()).select_from(_scope_query(user).where(Notification.is_read == False).subquery())
    ).scalar_one()

    return {
        "unread_count": int(unread_cnt),
        "items": [
            {
                "id": n.id,
                "type": n.notification_type.value,
                "title": n.title,
                "message": n.message,
                "amount_due": float(n.amount_due) if n.amount_due is not None else None,
                "due_date": n.due_date.isoformat() if n.due_date else None,
                "is_read": n.is_read,
                "created_at": n.created_at.isoformat(),
            }
            for n in rows
        ],
    }


@router.post("/{notification_id}/read")
def mark_read(
    notification_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    notif = db.execute(
        _scope_query(user).where(Notification.id == notification_id)
    ).scalar_one_or_none()
    if not notif:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Notification not found.")
    notif.is_read = True
    db.commit()
    return {"id": notif.id, "is_read": True}


@router.post("/mark-all-read")
def mark_all_read(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rows = db.execute(_scope_query(user).where(Notification.is_read == False)).scalars().all()
    for n in rows:
        n.is_read = True
    db.commit()
    return {"updated": len(rows)}


@router.post("/run-reminders")
def trigger_reminders(
    billing_period_id: int | None = Query(default=None),
    upcoming_days: int = Query(default=5, ge=1, le=30),
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return run_due_and_overdue_reminders(db, billing_period_id=billing_period_id, upcoming_days=upcoming_days)
