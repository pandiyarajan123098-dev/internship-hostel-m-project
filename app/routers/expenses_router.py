"""Expense Management APIs (Admin only, non-destructive reversals)."""

from __future__ import annotations

from datetime import date
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import desc, func, or_, select
from sqlalchemy.orm import Session, joinedload

from app.auth import log_audit, require_admin
from app.database import get_db
from app.models import Expense, ExpenseCategory, TransactionStatus, User
from app.schemas import ExpenseCreate, ReverseTransactionRequest
from app.utils import format_inr, from_paise, to_decimal, utcnow

router = APIRouter(prefix="/api/expenses", tags=["Expenses"])


@router.get("/categories")
def get_categories(admin: User = Depends(require_admin)):
    return [c.value for c in ExpenseCategory]


@router.get("")
def list_expenses(
    start_date: date | None = Query(default=None),
    end_date: date | None = Query(default=None),
    category: str | None = Query(default=None),
    hostel_id: int | None = Query(default=None),
    search: str | None = Query(default=None),
    include_reversed: bool = Query(default=False),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    q = select(Expense)
    if not include_reversed:
        q = q.where(Expense.status == TransactionStatus.ACTIVE)
    if start_date:
        q = q.where(Expense.expense_date >= start_date)
    if end_date:
        q = q.where(Expense.expense_date <= end_date)
    if category:
        q = q.where(Expense.category == category)
    if hostel_id:
        q = q.where(Expense.hostel_id == hostel_id)
    if search:
        term = f"%{search.strip()}%"
        q = q.where(
            or_(
                Expense.description.ilike(term),
                Expense.vendor_name.ilike(term),
                Expense.reference_number.ilike(term),
            )
        )

    total = db.execute(select(func.count()).select_from(q.subquery())).scalar_one()
    active_sum_q = q.where(Expense.status == TransactionStatus.ACTIVE)
    total_paise = db.execute(
        select(func.coalesce(func.sum(active_sum_q.subquery().c.amount), 0))
    ).scalar_one()

    rows = (
        db.execute(
            q.options(joinedload(Expense.hostel))
            .order_by(desc(Expense.expense_date), desc(Expense.id))
            .offset((page - 1) * page_size)
            .limit(page_size)
        )
        .scalars()
        .all()
    )

    items = [
        {
            "id": e.id,
            "category": e.category,
            "description": e.description,
            "amount": float(e.amount),
            "expense_date": e.expense_date.isoformat(),
            "payment_mode": e.payment_mode.value,
            "reference_number": e.reference_number or "-",
            "vendor_name": e.vendor_name or "-",
            "hostel_id": e.hostel_id,
            "hostel_name": e.hostel.name if e.hostel else "All Hostels",
            "status": e.status.value,
            "reversal_reason": e.reversal_reason,
        }
        for e in rows
    ]
    return {
        "items": items,
        "total": int(total),
        "total_amount": float(to_decimal(total_paise)),
        "page": page,
        "page_size": page_size,
        "total_pages": max(1, (int(total) + page_size - 1) // page_size),
    }


@router.post("", status_code=status.HTTP_201_CREATED)
def create_expense(
    payload: ExpenseCreate,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    exp = Expense(
        category=payload.category.strip(),
        description=payload.description.strip(),
        amount=to_decimal(payload.amount),
        expense_date=payload.expense_date,
        payment_mode=payload.payment_mode,
        reference_number=payload.reference_number.strip() if payload.reference_number else None,
        vendor_name=payload.vendor_name.strip() if payload.vendor_name else None,
        hostel_id=payload.hostel_id,
        recorded_by_id=admin.id,
        status=TransactionStatus.ACTIVE,
    )
    db.add(exp)
    db.flush()
    log_audit(
        db, admin, "RECORD_EXPENSE", "Expense", exp.id,
        f"Recorded {exp.category} expense of {format_inr(exp.amount)}: {exp.description}"
    )
    db.commit()
    return {
        "id": exp.id,
        "category": exp.category,
        "description": exp.description,
        "amount": float(exp.amount),
        "expense_date": exp.expense_date.isoformat(),
        "status": exp.status.value,
    }


@router.post("/{expense_id}/reverse")
def reverse_expense(
    expense_id: int,
    payload: ReverseTransactionRequest,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    exp = db.get(Expense, expense_id)
    if not exp:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Expense record not found.")
    if exp.status == TransactionStatus.REVERSED:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Expense is already reversed.")
    exp.status = TransactionStatus.REVERSED
    exp.reversed_by_id = admin.id
    exp.reversed_at = utcnow()
    exp.reversal_reason = payload.reason.strip()
    log_audit(
        db, admin, "REVERSE_EXPENSE", "Expense", exp.id,
        f"Reversed expense #{exp.id} ({format_inr(exp.amount)}): {payload.reason}"
    )
    db.commit()
    return {"id": exp.id, "status": exp.status.value, "reversal_reason": exp.reversal_reason}
