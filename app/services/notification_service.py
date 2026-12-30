"""Deduplicated student and warden fee notification service."""

from __future__ import annotations

from datetime import date, timedelta
from decimal import Decimal
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, joinedload

from app.models import (
    FeeStatus,
    Notification,
    NotificationType,
    Student,
    StudentFee,
    User,
    UserRole,
)
from app.utils import format_date_display, format_inr, today_local


def create_notification_once(
    db: Session,
    *,
    student: Student | None,
    user_id: int | None,
    hostel_id: int | None,
    notification_type: NotificationType,
    title: str,
    message: str,
    amount_due: Decimal | None = None,
    due_date: date | None = None,
    dedup_key: str | None = None,
) -> Notification | None:
    if dedup_key:
        exists = db.execute(
            select(Notification.id).where(Notification.dedup_key == dedup_key)
        ).scalar_one_or_none()
        if exists is not None:
            return None

    notif = Notification(
        user_id=user_id,
        student_id=student.id if student else None,
        hostel_id=hostel_id,
        notification_type=notification_type,
        title=title[:140],
        message=message,
        amount_due=amount_due,
        due_date=due_date,
        dedup_key=dedup_key,
    )
    try:
        with db.begin_nested():
            db.add(notif)
            db.flush()
        return notif
    except IntegrityError:
        return None


def notify_fee_generated(db: Session, student: Student, fee: StudentFee, period_label: str) -> None:
    formatted_amt = format_inr(fee.balance_amount, decimals=0)
    due_str = format_date_display(fee.due_date)
    create_notification_once(
        db,
        student=student,
        user_id=student.user_id,
        hostel_id=student.hostel_id,
        notification_type=NotificationType.FEE_GENERATED,
        title=f"New Fee Generated — {period_label}",
        message=(
            f"Your hostel fee payment of {formatted_amt} for {period_label} has been generated. "
            f"Please complete your payment before {due_str}."
        ),
        amount_due=fee.balance_amount,
        due_date=fee.due_date,
        dedup_key=f"fee_gen:{fee.id}",
    )


def notify_payment_recorded(
    db: Session,
    student: Student,
    fee: StudentFee,
    paid_amount: Decimal,
    receipt_number: str,
    period_label: str,
) -> None:
    paid_str = format_inr(paid_amount, decimals=2)
    bal_str = format_inr(fee.balance_amount, decimals=2)

    create_notification_once(
        db,
        student=student,
        user_id=student.user_id,
        hostel_id=student.hostel_id,
        notification_type=NotificationType.PAYMENT_RECEIVED,
        title=f"Payment Received — {paid_str}",
        message=(
            f"We received your payment of {paid_str} for {period_label}. "
            f"Receipt {receipt_number} is now available. Updated remaining balance: {bal_str}."
        ),
        amount_due=fee.balance_amount,
        due_date=fee.due_date,
        dedup_key=f"pay_rec:{receipt_number}",
    )

    if fee.balance_amount > 0:
        create_notification_once(
            db,
            student=student,
            user_id=student.user_id,
            hostel_id=student.hostel_id,
            notification_type=NotificationType.BALANCE_UPDATED,
            title=f"Balance Updated — {bal_str} Remaining",
            message=(
                f"After your payment of {paid_str}, your remaining hostel fee balance "
                f"for {period_label} is {bal_str}."
            ),
            amount_due=fee.balance_amount,
            due_date=fee.due_date,
            dedup_key=f"bal_upd:{receipt_number}",
        )

    create_notification_once(
        db,
        student=student,
        user_id=student.user_id,
        hostel_id=student.hostel_id,
        notification_type=NotificationType.RECEIPT_READY,
        title=f"Receipt Ready — {receipt_number}",
        message=(
            f"Your official payment receipt {receipt_number} for {paid_str} ({period_label}) "
            f"is ready to view, print, or download as PDF."
        ),
        amount_due=fee.balance_amount,
        due_date=fee.due_date,
        dedup_key=f"rcpt_rdy:{receipt_number}",
    )


def run_due_and_overdue_reminders(
    db: Session,
    billing_period_id: int | None = None,
    upcoming_days: int = 5,
    reference_date: date | None = None,
) -> dict:
    """Create deduplicated due-soon / reminder / overdue notifications (never duplicates per day)."""
    ref = reference_date or today_local()
    cutoff = ref + timedelta(days=upcoming_days)

    q = (
        select(StudentFee)
        .options(joinedload(StudentFee.student), joinedload(StudentFee.billing_period))
        .where(
            StudentFee.balance_amount > 0,
            StudentFee.status != FeeStatus.CANCELLED,
        )
    )
    if billing_period_id:
        q = q.where(StudentFee.billing_period_id == billing_period_id)

    fees = db.execute(q).scalars().all()
    overdue_sent = 0
    due_soon_sent = 0
    warden_alerts = 0
    overdue_by_hostel: dict[int, int] = {}

    for fee in fees:
        student = fee.student
        period_label = fee.billing_period.label
        amt_str = format_inr(fee.balance_amount, decimals=0)
        due_str = format_date_display(fee.due_date)

        if fee.due_date < ref:
            if fee.status != FeeStatus.OVERDUE:
                fee.status = FeeStatus.OVERDUE
            res = create_notification_once(
                db,
                student=student,
                user_id=student.user_id,
                hostel_id=student.hostel_id,
                notification_type=NotificationType.OVERDUE,
                title=f"Payment Overdue — {period_label}",
                message=(
                    f"Your hostel fee payment of {amt_str} for {period_label} is overdue "
                    f"(due date was {due_str}). Please clear the balance immediately."
                ),
                amount_due=fee.balance_amount,
                due_date=fee.due_date,
                dedup_key=f"overdue:{fee.id}:{ref.isoformat()}",
            )
            if res:
                overdue_sent += 1
            overdue_by_hostel[student.hostel_id] = overdue_by_hostel.get(student.hostel_id, 0) + 1
        elif fee.due_date <= cutoff:
            ntype = NotificationType.DUE_REMINDER if (fee.due_date - ref).days <= 2 else NotificationType.DUE_SOON
            title = (
                f"Payment Due Reminder — {period_label}"
                if ntype == NotificationType.DUE_REMINDER
                else f"Upcoming Due Date — {period_label}"
            )
            res = create_notification_once(
                db,
                student=student,
                user_id=student.user_id,
                hostel_id=student.hostel_id,
                notification_type=ntype,
                title=title,
                message=(
                    f"Your hostel fee payment of {amt_str} is pending. "
                    f"Please complete your payment before {due_str}."
                ),
                amount_due=fee.balance_amount,
                due_date=fee.due_date,
                dedup_key=f"due_rem:{fee.id}:{ref.isoformat()}",
            )
            if res:
                due_soon_sent += 1

    # Summary operational alert to each hostel's Warden
    if overdue_by_hostel:
        wardens = db.execute(
            select(User).where(User.role == UserRole.WARDEN, User.is_active == True)
        ).scalars().all()
        for warden in wardens:
            count = overdue_by_hostel.get(warden.assigned_hostel_id or -1, 0)
            if count > 0:
                res = create_notification_once(
                    db,
                    student=None,
                    user_id=warden.id,
                    hostel_id=warden.assigned_hostel_id,
                    notification_type=NotificationType.OVERDUE,
                    title=f"{count} Student(s) with Overdue Fees",
                    message=(
                        f"Your assigned hostel currently has {count} student(s) with overdue "
                        f"hostel fee balances as of {format_date_display(ref)}."
                    ),
                    due_date=ref,
                    dedup_key=f"warden_overdue:{warden.id}:{ref.isoformat()}",
                )
                if res:
                    warden_alerts += 1

    db.commit()
    return {
        "overdue_notifications_created": overdue_sent,
        "due_reminders_created": due_soon_sent,
        "warden_alerts_created": warden_alerts,
    }
