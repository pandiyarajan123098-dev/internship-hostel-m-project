"""Atomic transactional payment recording, idempotency, receipts, and safe reversals."""

from __future__ import annotations

import hashlib
from decimal import Decimal
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, joinedload

from app.auth import log_audit
from app.models import (
    FeeStatus,
    NotificationType,
    Payment,
    PaymentMode,
    PaymentReceipt,
    Student,
    StudentFee,
    TransactionStatus,
    User,
)
from app.schemas import RecordPaymentRequest
from app.services.fee_service import compute_fee_status, recompute_student_fee
from app.services.notification_service import create_notification_once, notify_payment_recorded
from app.utils import format_inr, from_paise, to_decimal, utcnow


class PaymentConflictError(ValueError):
    """Raised when a duplicate payment or invalid payment state occurs."""


def _next_receipt_number(db: Session, year: int) -> str:
    prefix = f"REC-{year}-"
    max_id = db.execute(select(func.coalesce(func.max(PaymentReceipt.id), 0))).scalar_one()
    seq = int(max_id) + 1
    candidate = f"{prefix}{seq:05d}"
    while db.execute(
        select(PaymentReceipt.id).where(PaymentReceipt.receipt_number == candidate)
    ).scalar_one_or_none():
        seq += 1
        candidate = f"{prefix}{seq:05d}"
    return candidate


def _make_verification_code(receipt_no: str, student_code: str, amount: Decimal) -> str:
    raw = f"{receipt_no}|{student_code}|{amount:.2f}|HOSTELFLOW".encode("utf-8")
    return hashlib.sha256(raw).hexdigest()[:12].upper()


def record_payment_atomic(
    db: Session,
    req: RecordPaymentRequest,
    actor: User,
) -> dict:
    """Record a payment safely inside a transaction with idempotency and duplicate-ref guards."""
    # 1. Idempotency check (return existing payment if exact retry)
    existing_by_key = db.execute(
        select(Payment)
        .options(joinedload(Payment.receipt), joinedload(Payment.billing_period))
        .where(Payment.idempotency_key == req.idempotency_key)
    ).scalar_one_or_none()
    if existing_by_key:
        return serialize_payment(db, existing_by_key, idempotent_replay=True)

    # 2. Duplicate transaction reference check
    if req.transaction_ref:
        dup_ref = db.execute(
            select(Payment.id).where(Payment.transaction_ref == req.transaction_ref)
        ).scalar_one_or_none()
        if dup_ref:
            raise PaymentConflictError(
                f"Duplicate transaction reference '{req.transaction_ref}' is already recorded."
            )

    # 3. Validate StudentFee and remaining balance
    fee = db.execute(
        select(StudentFee)
        .options(
            joinedload(StudentFee.student).joinedload(Student.hostel),
            joinedload(StudentFee.student).joinedload(Student.room),
            joinedload(StudentFee.billing_period),
        )
        .where(StudentFee.id == req.student_fee_id)
    ).scalar_one_or_none()
    if not fee:
        raise LookupError("Student fee record not found.")
    if fee.status == FeeStatus.CANCELLED:
        raise PaymentConflictError("Cannot record payment against a cancelled fee record.")

    # Recalculate authoritative paid total from ACTIVE payments
    paid_val = db.execute(
        select(func.coalesce(func.sum(Payment.amount), 0)).where(
            Payment.student_fee_id == fee.id,
            Payment.status == TransactionStatus.ACTIVE,
        )
    ).scalar_one()
    previously_paid = to_decimal(paid_val)
    net_due = fee.total_amount - fee.adjustment_amount
    current_balance = net_due - previously_paid
    if current_balance <= Decimal("0.00"):
        raise PaymentConflictError("This fee record is already fully paid.")

    pay_amount = to_decimal(req.amount)
    if pay_amount <= Decimal("0.00"):
        raise PaymentConflictError("Payment amount must be greater than zero.")
    if pay_amount > current_balance:
        raise PaymentConflictError(
            f"Payment amount ({format_inr(pay_amount)}) exceeds remaining balance ({format_inr(current_balance)})."
        )

    remaining_after = current_balance - pay_amount
    new_paid = previously_paid + pay_amount
    _, new_status = compute_fee_status(
        fee.total_amount, fee.adjustment_amount, new_paid, fee.due_date
    )

    try:
        payment = Payment(
            student_fee_id=fee.id,
            student_id=fee.student_id,
            billing_period_id=fee.billing_period_id,
            amount=pay_amount,
            previously_paid_snapshot=previously_paid,
            remaining_balance_snapshot=remaining_after,
            payment_date=req.payment_date,
            payment_mode=req.payment_mode,
            transaction_ref=req.transaction_ref,
            idempotency_key=req.idempotency_key,
            notes=req.notes,
            status=TransactionStatus.ACTIVE,
            recorded_by_id=actor.id,
        )
        db.add(payment)
        db.flush()

        # Update StudentFee atomically
        fee.paid_amount = new_paid
        fee.balance_amount = remaining_after
        fee.status = new_status

        # Clear overdue restriction automatically when student balance is settled
        if remaining_after == Decimal("0.00") and fee.student.action_restricted:
            fee.student.action_restricted = False
            fee.student.restriction_reason = None

        # Create Receipt from saved transaction
        receipt_no = _next_receipt_number(db, req.payment_date.year)
        v_code = _make_verification_code(receipt_no, fee.student.student_code, pay_amount)
        receipt = PaymentReceipt(
            receipt_number=receipt_no,
            payment_id=payment.id,
            student_id=fee.student_id,
            billing_period_label=fee.billing_period.label,
            fee_amount_snapshot=net_due,
            previously_paid_snapshot=previously_paid,
            current_payment_snapshot=pay_amount,
            remaining_balance_snapshot=remaining_after,
            verification_code=v_code,
        )
        db.add(receipt)
        db.flush()

        notify_payment_recorded(
            db,
            student=fee.student,
            fee=fee,
            paid_amount=pay_amount,
            receipt_number=receipt_no,
            period_label=fee.billing_period.label,
        )

        log_audit(
            db,
            actor,
            action="RECORD_PAYMENT",
            entity_type="Payment",
            entity_id=payment.id,
            summary=(
                f"Recorded {format_inr(pay_amount)} ({req.payment_mode.value}) from "
                f"{fee.student.student_code} ({fee.billing_period.label}); receipt {receipt_no}"
            ),
            details={
                "student_fee_id": fee.id,
                "amount": str(pay_amount),
                "mode": req.payment_mode.value,
                "transaction_ref": req.transaction_ref,
                "receipt_number": receipt_no,
                "remaining_balance": str(remaining_after),
            },
        )
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        # Handle race condition on idempotency key or transaction_ref
        existing = db.execute(
            select(Payment)
            .options(joinedload(Payment.receipt), joinedload(Payment.billing_period))
            .where(Payment.idempotency_key == req.idempotency_key)
        ).scalar_one_or_none()
        if existing:
            return serialize_payment(db, existing, idempotent_replay=True)
        raise PaymentConflictError(
            "Duplicate transaction reference or conflicting payment detected."
        ) from exc

    db.refresh(payment)
    return serialize_payment(db, payment, idempotent_replay=False)


def reverse_payment(
    db: Session,
    payment_id: int,
    reason: str,
    actor: User,
) -> dict:
    """Non-destructively reverse a payment and recompute the student fee balance."""
    payment = db.execute(
        select(Payment)
        .options(
            joinedload(Payment.student_fee).joinedload(StudentFee.student),
            joinedload(Payment.receipt),
            joinedload(Payment.billing_period),
        )
        .where(Payment.id == payment_id)
    ).scalar_one_or_none()
    if not payment:
        raise LookupError("Payment transaction not found.")
    if payment.status == TransactionStatus.REVERSED:
        raise PaymentConflictError("Payment has already been reversed.")

    payment.status = TransactionStatus.REVERSED
    payment.reversed_by_id = actor.id
    payment.reversed_at = utcnow()
    payment.reversal_reason = reason.strip()
    db.flush()

    fee = payment.student_fee
    recompute_student_fee(db, fee)

    create_notification_once(
        db,
        student=fee.student,
        user_id=fee.student.user_id,
        hostel_id=fee.student.hostel_id,
        notification_type=NotificationType.PAYMENT_REVERSED,
        title=f"Payment Reversed — {format_inr(payment.amount)}",
        message=(
            f"A payment of {format_inr(payment.amount)} for {payment.billing_period.label} "
            f"was reversed. Reason: {payment.reversal_reason}. "
            f"Updated pending balance: {format_inr(fee.balance_amount)}."
        ),
        amount_due=fee.balance_amount,
        due_date=fee.due_date,
        dedup_key=f"pay_rev:{payment.id}",
    )

    log_audit(
        db,
        actor,
        action="REVERSE_PAYMENT",
        entity_type="Payment",
        entity_id=payment.id,
        summary=f"Reversed payment #{payment.id} ({format_inr(payment.amount)}) for {fee.student.student_code}: {reason}",
        details={
            "payment_id": payment.id,
            "student_fee_id": fee.id,
            "reversed_amount": str(payment.amount),
            "new_balance": str(fee.balance_amount),
            "reason": reason,
        },
    )
    db.commit()
    return serialize_payment(db, payment)


def serialize_payment(db: Session, p: Payment, idempotent_replay: bool = False) -> dict:
    fee = p.student_fee if p.student_fee else db.get(StudentFee, p.student_fee_id)
    st = db.get(Student, p.student_id)
    return {
        "id": p.id,
        "student_fee_id": p.student_fee_id,
        "student_id": p.student_id,
        "student_code": st.student_code if st else "",
        "student_name": st.full_name if st else "",
        "billing_period_id": p.billing_period_id,
        "billing_period_label": p.billing_period.label if p.billing_period else "",
        "amount": float(p.amount),
        "previously_paid": float(p.previously_paid_snapshot),
        "remaining_balance": float(p.remaining_balance_snapshot),
        "current_fee_balance": float(fee.balance_amount) if fee else 0.0,
        "current_fee_status": fee.status.value if fee else "",
        "payment_date": p.payment_date.isoformat(),
        "payment_mode": p.payment_mode.value,
        "transaction_ref": p.transaction_ref,
        "notes": p.notes,
        "status": p.status.value,
        "reversal_reason": p.reversal_reason,
        "receipt_id": p.receipt.id if p.receipt else None,
        "receipt_number": p.receipt.receipt_number if p.receipt else None,
        "idempotent_replay": idempotent_replay,
        "created_at": p.created_at.isoformat(),
    }


def get_receipt_detail(db: Session, receipt_id: int) -> dict | None:
    receipt = db.execute(
        select(PaymentReceipt)
        .options(
            joinedload(PaymentReceipt.payment)
            .joinedload(Payment.student_fee)
            .joinedload(StudentFee.items),
            joinedload(PaymentReceipt.payment).joinedload(Payment.recorded_by),
            joinedload(PaymentReceipt.student).joinedload(Student.hostel),
            joinedload(PaymentReceipt.student).joinedload(Student.room),
        )
        .where(PaymentReceipt.id == receipt_id)
    ).unique().scalar_one_or_none()
    if not receipt:
        return None

    p = receipt.payment
    st = receipt.student
    fee = p.student_fee
    return {
        "id": receipt.id,
        "receipt_number": receipt.receipt_number,
        "verification_code": receipt.verification_code,
        "issued_at": receipt.issued_at.isoformat(),
        "payment_id": p.id,
        "payment_status": p.status.value,
        "payment_date": p.payment_date.isoformat(),
        "payment_mode": p.payment_mode.value,
        "transaction_ref": p.transaction_ref or "CASH-COUNTER",
        "notes": p.notes,
        "recorded_by": p.recorded_by.full_name if p.recorded_by else "System",
        "billing_period_label": receipt.billing_period_label,
        "student_id": st.id,
        "student_code": st.student_code,
        "student_name": st.full_name,
        "department": st.department,
        "academic_year": st.academic_year,
        "hostel_name": st.hostel.name if st.hostel else "-",
        "room_number": st.room.room_number if st.room else "-",
        "room_type": st.room.room_type if st.room else "-",
        "fee_amount": float(receipt.fee_amount_snapshot),
        "previously_paid": float(receipt.previously_paid_snapshot),
        "current_payment": float(receipt.current_payment_snapshot),
        "remaining_balance": float(receipt.remaining_balance_snapshot),
        "items": [{"label": it.label, "amount": float(it.amount)} for it in (fee.items if fee else [])],
    }
