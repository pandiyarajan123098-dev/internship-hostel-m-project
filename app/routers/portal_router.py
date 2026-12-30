"""Restricted Warden operational APIs & private Student personal fee APIs."""

from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import desc, select
from sqlalchemy.orm import Session, joinedload

from app.auth import require_student, require_warden
from app.database import get_db
from app.models import Hostel, Notification, Student, User
from app.services.fee_service import (
    get_fee_dashboard_summary,
    get_student_financial_ledger,
    list_student_fees_paginated,
)

router = APIRouter(prefix="/api/portal", tags=["Warden & Student Portals"])


# ========================
# WARDEN (Hostel-scoped)
# ========================
@router.get("/warden/summary")
def warden_summary(
    billing_period_id: int | None = Query(default=None),
    warden: User = Depends(require_warden),
    db: Session = Depends(get_db),
):
    """Operational fee summary scoped strictly to the Warden's assigned hostel."""
    hostel = db.get(Hostel, warden.assigned_hostel_id)
    summary = get_fee_dashboard_summary(
        db,
        billing_period_id=billing_period_id,
        hostel_id=warden.assigned_hostel_id,
    )
    # Remove unrestricted revenue totals from Warden operational view? Keep hostel operational summary clear
    return {
        "hostel": {
            "id": hostel.id,
            "code": hostel.code,
            "name": hostel.name,
            "block_label": hostel.block_label,
        },
        "billing_period": summary["billing_period"],
        "total_students": summary["total_students"],
        "fully_paid_students": summary["fully_paid_students"],
        "partially_paid_students": summary["partially_paid_students"],
        "unpaid_students": summary["unpaid_students"],
        "overdue_students": summary["overdue_students"],
        "completion_percentage": summary["completion_percentage"],
        "total_pending_dues": summary["total_pending"],
        "overdue_amount": summary["overdue_amount"],
    }


@router.get("/warden/students")
def warden_students_fee_status(
    billing_period_id: int | None = Query(default=None),
    search: str | None = Query(default=None),
    status_filter: str | None = Query(default=None, alias="status"),
    department: str | None = Query(default=None),
    academic_year: str | None = Query(default=None),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    warden: User = Depends(require_warden),
    db: Session = Depends(get_db),
):
    """List ONLY the assigned hostel's students, payment status, due dates, and restriction info."""
    data = list_student_fees_paginated(
        db,
        billing_period_id=billing_period_id,
        search=search,
        hostel_id=warden.assigned_hostel_id,  # STRICT backend scoping
        department=department,
        academic_year=academic_year,
        status_filter=status_filter,
        sort_by="due_asc",
        page=page,
        page_size=page_size,
    )
    # Expose operational fields only (no receipt/transaction editing controls)
    clean_items = [
        {
            "student_id": r["student_id"],
            "student_code": r["student_code"],
            "student_name": r["student_name"],
            "department": r["department"],
            "academic_year": r["academic_year"],
            "room_number": r["room_number"],
            "hostel_name": r["hostel_name"],
            "billing_period_label": r["billing_period_label"],
            "pending_amount": r["balance_amount"],
            "due_date": r["due_date"],
            "status": r["status"],
            "is_overdue": r["is_overdue"],
            "action_restricted": r["action_restricted"],
            "restriction_reason": r["restriction_reason"],
        }
        for r in data["items"]
    ]
    data["items"] = clean_items
    return data


@router.get("/warden/students/{student_id}")
def warden_student_detail(
    student_id: int,
    warden: User = Depends(require_warden),
    db: Session = Depends(get_db),
):
    st = db.execute(
        select(Student)
        .options(joinedload(Student.hostel), joinedload(Student.room))
        .where(Student.id == student_id)
    ).scalar_one_or_none()
    if not st:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Student not found.")
    if st.hostel_id != warden.assigned_hostel_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only view students in your assigned hostel.",
        )
    ledger = get_student_financial_ledger(db, student_id)
    # Strip Admin-only financial audit details, keep operational status & due dates
    return {
        "student": ledger["student"],
        "summary": {
            "total_pending": ledger["summary"]["total_pending"],
            "upcoming_due_date": ledger["summary"]["upcoming_due_date"],
            "overall_status": ledger["summary"]["overall_status"],
        },
        "fees": [
            {
                "billing_period_label": f["billing_period_label"],
                "due_date": f["due_date"],
                "balance_amount": f["balance_amount"],
                "status": f["status"],
            }
            for f in ledger["fees"]
        ],
    }


@router.get("/warden/notifications")
def warden_notifications(
    warden: User = Depends(require_warden),
    db: Session = Depends(get_db),
):
    """Payment-related alerts strictly for the Warden's assigned hostel."""
    rows = (
        db.execute(
            select(Notification)
            .where(
                (Notification.user_id == warden.id)
                | (Notification.hostel_id == warden.assigned_hostel_id)
            )
            .order_by(desc(Notification.created_at))
            .limit(40)
        )
        .scalars()
        .all()
    )
    return {
        "items": [
            {
                "id": n.id,
                "type": n.notification_type.value,
                "title": n.title,
                "message": n.message,
                "due_date": n.due_date.isoformat() if n.due_date else None,
                "created_at": n.created_at.isoformat(),
                "is_read": n.is_read,
            }
            for n in rows
        ]
    }


# ========================
# STUDENT (Strictly Private)
# ========================
@router.get("/student/me/fees")
def student_my_fees(
    user: User = Depends(require_student),
    db: Session = Depends(get_db),
):
    if not user.student_profile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No student profile linked to this account.",
        )
    ledger = get_student_financial_ledger(db, user.student_profile.id)
    return ledger
