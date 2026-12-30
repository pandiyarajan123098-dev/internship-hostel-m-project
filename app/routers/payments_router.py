"""Payments and Receipts APIs with atomic recording, reversals, and PDF downloads."""

from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy import desc, func, or_, select
from sqlalchemy.orm import Session, joinedload

from app.auth import get_current_user, require_admin
from app.database import get_db
from app.models import Payment, PaymentReceipt, Student, User, UserRole
from app.schemas import RecordPaymentRequest, ReverseTransactionRequest
from app.services.export_service import generate_receipt_pdf
from app.services.payment_service import (
    PaymentConflictError,
    get_receipt_detail,
    record_payment_atomic,
    reverse_payment,
)

router = APIRouter(prefix="/api/payments", tags=["Payments & Receipts"])


@router.post("", status_code=status.HTTP_201_CREATED)
def create_payment(
    payload: RecordPaymentRequest,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    try:
        return record_payment_atomic(db, payload, admin)
    except LookupError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)) from exc
    except PaymentConflictError as exc:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(exc)) from exc


@router.post("/{payment_id}/reverse")
def reverse_payment_endpoint(
    payment_id: int,
    payload: ReverseTransactionRequest,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    try:
        return reverse_payment(db, payment_id, payload.reason, admin)
    except LookupError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)) from exc
    except PaymentConflictError as exc:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(exc)) from exc


@router.get("")
def list_payments(
    search: str | None = Query(default=None),
    payment_mode: str | None = Query(default=None),
    billing_period_id: int | None = Query(default=None),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    q = (
        select(Payment)
        .join(Student, Student.id == Payment.student_id)
        .outerjoin(PaymentReceipt, PaymentReceipt.payment_id == Payment.id)
    )
    if search:
        term = f"%{search.strip()}%"
        q = q.where(
            or_(
                Student.full_name.ilike(term),
                Student.student_code.ilike(term),
                Payment.transaction_ref.ilike(term),
                PaymentReceipt.receipt_number.ilike(term),
            )
        )
    if payment_mode:
        q = q.where(Payment.payment_mode == payment_mode.upper())
    if billing_period_id:
        q = q.where(Payment.billing_period_id == billing_period_id)

    total = db.execute(select(func.count()).select_from(q.subquery())).scalar_one()
    rows = (
        db.execute(
            q.options(
                joinedload(Payment.student).joinedload(Student.room),
                joinedload(Payment.billing_period),
                joinedload(Payment.receipt),
            )
            .order_by(desc(Payment.payment_date), desc(Payment.id))
            .offset((page - 1) * page_size)
            .limit(page_size)
        )
        .unique()
        .scalars()
        .all()
    )

    items = [
        {
            "id": p.id,
            "student_id": p.student_id,
            "student_code": p.student.student_code,
            "student_name": p.student.full_name,
            "room_number": p.student.room.room_number if p.student.room else "-",
            "billing_period_label": p.billing_period.label,
            "amount": float(p.amount),
            "previously_paid": float(p.previously_paid_snapshot),
            "remaining_balance": float(p.remaining_balance_snapshot),
            "payment_date": p.payment_date.isoformat(),
            "payment_mode": p.payment_mode.value,
            "transaction_ref": p.transaction_ref or "CASH-COUNTER",
            "status": p.status.value,
            "reversal_reason": p.reversal_reason,
            "receipt_id": p.receipt.id if p.receipt else None,
            "receipt_number": p.receipt.receipt_number if p.receipt else None,
        }
        for p in rows
    ]
    return {
        "items": items,
        "total": int(total),
        "page": page,
        "page_size": page_size,
        "total_pages": max(1, (int(total) + page_size - 1) // page_size),
    }


def _authorize_receipt_access(user: User, receipt: dict) -> None:
    if user.role == UserRole.ADMIN:
        return
    if user.role == UserRole.STUDENT:
        if user.student_profile and user.student_profile.id == receipt["student_id"]:
            return
    raise HTTPException(
        status_code=status.HTTP_403_FORBIDDEN,
        detail="You do not have permission to view this receipt.",
    )


@router.get("/receipts/{receipt_id}")
def get_receipt(
    receipt_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    receipt = get_receipt_detail(db, receipt_id)
    if not receipt:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Receipt not found.")
    _authorize_receipt_access(user, receipt)
    return receipt


@router.get("/receipts/{receipt_id}/pdf")
def download_receipt_pdf(
    receipt_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    receipt = get_receipt_detail(db, receipt_id)
    if not receipt:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Receipt not found.")
    _authorize_receipt_access(user, receipt)
    pdf_bytes = generate_receipt_pdf(receipt)
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{receipt["receipt_number"]}.pdf"'},
    )
