"""Fee management service: structures, idempotent bulk generation, KPIs, paginated ledger."""

from __future__ import annotations

from datetime import date
from decimal import Decimal
import calendar
from sqlalchemy import and_, asc, desc, func, or_, select
from sqlalchemy.orm import Session, joinedload

from app.auth import log_audit
from app.models import (
    BillingPeriod,
    FeeStatus,
    FeeStructure,
    FeeType,
    Hostel,
    Payment,
    Room,
    Student,
    StudentFee,
    StudentFeeItem,
    TransactionStatus,
    User,
)
from app.schemas import GenerateFeesRequest
from app.services.notification_service import notify_fee_generated
from app.utils import (
    calc_percentage,
    format_inr,
    format_period_label,
    from_paise,
    month_bounds,
    to_decimal,
    today_local,
)


def compute_fee_status(
    total_amount: Decimal,
    adjustment_amount: Decimal,
    paid_amount: Decimal,
    due_date: date,
    reference_date: date | None = None,
) -> tuple[Decimal, FeeStatus]:
    """Derive exact remaining balance and payment status."""
    ref = reference_date or today_local()
    balance = (to_decimal(total_amount) - to_decimal(adjustment_amount) - to_decimal(paid_amount))
    if balance < Decimal("0.00"):
        balance = Decimal("0.00")

    if balance == Decimal("0.00"):
        return balance, FeeStatus.PAID
    if due_date < ref:
        return balance, FeeStatus.OVERDUE
    if to_decimal(paid_amount) > Decimal("0.00"):
        return balance, FeeStatus.PARTIALLY_PAID
    return balance, FeeStatus.PENDING


def recompute_student_fee(db: Session, fee: StudentFee, reference_date: date | None = None) -> StudentFee:
    """Recompute paid_amount, balance_amount, and status strictly from ACTIVE payments."""
    paid_val = db.execute(
        select(func.coalesce(func.sum(Payment.amount), 0)).where(
            Payment.student_fee_id == fee.id,
            Payment.status == TransactionStatus.ACTIVE,
        )
    ).scalar_one()
    paid_dec = to_decimal(paid_val)
    balance, status = compute_fee_status(
        fee.total_amount, fee.adjustment_amount, paid_dec, fee.due_date, reference_date
    )
    fee.paid_amount = paid_dec
    fee.balance_amount = balance
    if fee.status != FeeStatus.CANCELLED:
        fee.status = status
    return fee


def get_or_create_billing_period(
    db: Session, year: int, month: int, due_day: int = 10
) -> BillingPeriod:
    code = f"{year:04d}-{month:02d}"
    existing = db.execute(
        select(BillingPeriod).where(BillingPeriod.code == code)
    ).scalar_one_or_none()
    if existing:
        return existing

    start_d, end_d = month_bounds(year, month)
    max_day = calendar.monthrange(year, month)[1]
    actual_due_day = min(max(due_day, 1), max_day)
    bp = BillingPeriod(
        year=year,
        month=month,
        code=code,
        label=format_period_label(year, month),
        start_date=start_d,
        end_date=end_d,
        due_date=date(year, month, actual_due_day),
    )
    db.add(bp)
    db.flush()
    return bp


def get_latest_billing_period(db: Session) -> BillingPeriod | None:
    return db.execute(
        select(BillingPeriod).order_by(desc(BillingPeriod.year), desc(BillingPeriod.month)).limit(1)
    ).scalar_one_or_none()


def get_fee_dashboard_summary(
    db: Session,
    billing_period_id: int | None = None,
    hostel_id: int | None = None,
    reference_date: date | None = None,
) -> dict:
    """Compute exact integer-paise KPIs and separated completion vs collection percentages."""
    ref = reference_date or today_local()
    bp = db.get(BillingPeriod, billing_period_id) if billing_period_id else get_latest_billing_period(db)
    if not bp:
        return {
            "billing_period": None,
            "total_students": 0,
            "total_assigned": 0.0,
            "total_adjustments": 0.0,
            "total_collected": 0.0,
            "total_pending": 0.0,
            "partially_paid_amount": 0.0,
            "unpaid_amount": 0.0,
            "overdue_amount": 0.0,
            "fully_paid_students": 0,
            "partially_paid_students": 0,
            "unpaid_students": 0,
            "overdue_students": 0,
            "completion_percentage": 0.0,
            "collection_percentage": 0.0,
        }

    # Fetch compact tuples (total, adj, paid, bal, due_date) in a single indexed query
    q = (
        select(
            StudentFee.total_amount,
            StudentFee.adjustment_amount,
            StudentFee.paid_amount,
            StudentFee.balance_amount,
            StudentFee.due_date,
        )
        .join(Student, Student.id == StudentFee.student_id)
        .where(
            StudentFee.billing_period_id == bp.id,
            StudentFee.status != FeeStatus.CANCELLED,
        )
    )
    if hostel_id:
        q = q.where(Student.hostel_id == hostel_id)

    rows = db.execute(q).all()

    total_students = len(rows)
    total_assigned = Decimal("0.00")
    total_adjustments = Decimal("0.00")
    total_collected = Decimal("0.00")
    total_pending = Decimal("0.00")
    partially_paid_amount = Decimal("0.00")
    unpaid_amount = Decimal("0.00")
    overdue_amount = Decimal("0.00")

    fully_paid = 0
    partially_paid = 0
    unpaid = 0
    overdue = 0

    for total_amt, adj_amt, paid_amt, bal_amt, due_d in rows:
        total_assigned += total_amt
        total_adjustments += adj_amt
        total_collected += paid_amt
        total_pending += bal_amt

        if bal_amt == Decimal("0.00"):
            fully_paid += 1
        elif paid_amt > Decimal("0.00"):
            partially_paid += 1
            partially_paid_amount += bal_amt
            if due_d < ref:
                overdue += 1
                overdue_amount += bal_amt
        else:
            unpaid += 1
            unpaid_amount += bal_amt
            if due_d < ref:
                overdue += 1
                overdue_amount += bal_amt

    net_assigned = total_assigned - total_adjustments
    completion_pct = calc_percentage(fully_paid, total_students, 1)
    collection_pct = calc_percentage(total_collected, net_assigned, 1)

    return {
        "billing_period": {
            "id": bp.id,
            "code": bp.code,
            "label": bp.label,
            "year": bp.year,
            "month": bp.month,
            "start_date": bp.start_date.isoformat(),
            "end_date": bp.end_date.isoformat(),
            "due_date": bp.due_date.isoformat(),
        },
        "total_students": total_students,
        "total_assigned": float(total_assigned),
        "total_adjustments": float(total_adjustments),
        "net_assigned": float(net_assigned),
        "total_collected": float(total_collected),
        "total_pending": float(total_pending),
        "partially_paid_amount": float(partially_paid_amount),
        "unpaid_amount": float(unpaid_amount),
        "overdue_amount": float(overdue_amount),
        "fully_paid_students": fully_paid,
        "partially_paid_students": partially_paid,
        "unpaid_students": unpaid,
        "overdue_students": overdue,
        # Strictly separated metrics:
        "completion_percentage": completion_pct,   # fully_paid_students / total_students
        "collection_percentage": collection_pct,   # total_collected / net_assigned
    }


def list_student_fees_paginated(
    db: Session,
    *,
    billing_period_id: int | None = None,
    search: str | None = None,
    hostel_id: int | None = None,
    department: str | None = None,
    academic_year: str | None = None,
    room_type: str | None = None,
    status_filter: str | None = None,
    sort_by: str = "pending_desc",
    page: int = 1,
    page_size: int = 20,
    reference_date: date | None = None,
) -> dict:
    """Server-side paginated student fee ledger optimized for 1,000+ students."""
    ref = reference_date or today_local()
    page = max(1, page)
    page_size = min(max(1, page_size), 100)

    bp = db.get(BillingPeriod, billing_period_id) if billing_period_id else get_latest_billing_period(db)
    if not bp:
        return {"items": [], "total": 0, "page": page, "page_size": page_size, "total_pages": 1, "billing_period": None}

    base_q = (
        select(StudentFee)
        .join(Student, Student.id == StudentFee.student_id)
        .join(Hostel, Hostel.id == Student.hostel_id)
        .outerjoin(Room, Room.id == Student.room_id)
        .where(
            StudentFee.billing_period_id == bp.id,
            StudentFee.status != FeeStatus.CANCELLED,
        )
    )

    if search:
        term = f"%{search.strip()}%"
        base_q = base_q.where(
            or_(
                Student.full_name.ilike(term),
                Student.student_code.ilike(term),
                Room.room_number.ilike(term),
                Student.email.ilike(term),
            )
        )
    if hostel_id:
        base_q = base_q.where(Student.hostel_id == hostel_id)
    if department:
        base_q = base_q.where(Student.department == department)
    if academic_year:
        base_q = base_q.where(Student.academic_year == academic_year)
    if room_type:
        base_q = base_q.where(Room.room_type == room_type)

    if status_filter:
        sf = status_filter.upper()
        if sf == "PAID":
            base_q = base_q.where(StudentFee.balance_amount == 0)
        elif sf == "PARTIALLY_PAID":
            base_q = base_q.where(StudentFee.paid_amount > 0, StudentFee.balance_amount > 0)
        elif sf == "PENDING":
            base_q = base_q.where(
                StudentFee.paid_amount == 0,
                StudentFee.balance_amount > 0,
                StudentFee.due_date >= ref,
            )
        elif sf == "UNPAID":
            base_q = base_q.where(StudentFee.paid_amount == 0, StudentFee.balance_amount > 0)
        elif sf == "OVERDUE":
            base_q = base_q.where(StudentFee.balance_amount > 0, StudentFee.due_date < ref)

    total = db.execute(select(func.count()).select_from(base_q.subquery())).scalar_one()

    sort_map = {
        "pending_desc": [desc(StudentFee.balance_amount), asc(Student.full_name)],
        "pending_asc": [asc(StudentFee.balance_amount), asc(Student.full_name)],
        "due_asc": [asc(StudentFee.due_date), desc(StudentFee.balance_amount)],
        "due_desc": [desc(StudentFee.due_date), desc(StudentFee.balance_amount)],
        "name_asc": [asc(Student.full_name)],
        "name_desc": [desc(Student.full_name)],
        "id_asc": [asc(Student.student_code)],
    }
    order_clauses = sort_map.get(sort_by, sort_map["pending_desc"])

    rows = (
        db.execute(
            base_q.options(
                joinedload(StudentFee.student).joinedload(Student.hostel),
                joinedload(StudentFee.student).joinedload(Student.room),
                joinedload(StudentFee.billing_period),
                joinedload(StudentFee.payments).joinedload(Payment.receipt),
            )
            .order_by(*order_clauses)
            .offset((page - 1) * page_size)
            .limit(page_size)
        )
        .unique()
        .scalars()
        .all()
    )

    items = []
    for fee in rows:
        st = fee.student
        rm = st.room
        hs = st.hostel
        _, eff_status = compute_fee_status(
            fee.total_amount, fee.adjustment_amount, fee.paid_amount, fee.due_date, ref
        )
        active_payments = [p for p in fee.payments if p.status == TransactionStatus.ACTIVE]
        active_payments.sort(key=lambda p: (p.payment_date, p.id), reverse=True)
        latest_receipt_id = active_payments[0].receipt.id if active_payments and active_payments[0].receipt else None
        latest_receipt_number = (
            active_payments[0].receipt.receipt_number if active_payments and active_payments[0].receipt else None
        )
        items.append(
            {
                "id": fee.id,
                "student_id": st.id,
                "student_code": st.student_code,
                "student_name": st.full_name,
                "department": st.department,
                "academic_year": st.academic_year,
                "hostel_id": hs.id,
                "hostel_name": hs.name,
                "hostel_code": hs.code,
                "room_number": rm.room_number if rm else "-",
                "room_type": rm.room_type if rm else "-",
                "billing_period_id": bp.id,
                "billing_period_label": bp.label,
                "total_amount": float(fee.total_amount),
                "adjustment_amount": float(fee.adjustment_amount),
                "paid_amount": float(fee.paid_amount),
                "balance_amount": float(fee.balance_amount),
                "due_date": fee.due_date.isoformat(),
                "status": eff_status.value,
                "is_overdue": fee.balance_amount > 0 and fee.due_date < ref,
                "is_partially_paid": fee.paid_amount > 0 and fee.balance_amount > 0,
                "action_restricted": st.action_restricted,
                "restriction_reason": st.restriction_reason,
                "payment_count": len(active_payments),
                "latest_receipt_id": latest_receipt_id,
                "latest_receipt_number": latest_receipt_number,
            }
        )

    total_pages = max(1, (total + page_size - 1) // page_size)
    return {
        "items": items,
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": total_pages,
        "billing_period": {"id": bp.id, "code": bp.code, "label": bp.label, "due_date": bp.due_date.isoformat()},
    }


def _match_structures_for_student(
    student: Student,
    structures: list[FeeStructure],
    period_start: date,
) -> list[tuple[str, Decimal, int | None, int | None]]:
    """Determine applicable fee line snapshots for a student on the period start date."""
    lines: list[tuple[str, Decimal, int | None, int | None]] = []
    rm_type = student.room.room_type if student.room else None

    # Prefer the most specific active structure per fee_type_id
    by_type: dict[int, tuple[int, FeeStructure]] = {}
    for fs in structures:
        if not fs.is_active:
            continue
        if fs.effective_from > period_start:
            continue
        if fs.effective_to and fs.effective_to < period_start:
            continue
        if fs.hostel_id is not None and fs.hostel_id != student.hostel_id:
            continue
        if fs.room_type is not None and fs.room_type != rm_type:
            continue
        if fs.academic_year is not None and fs.academic_year != student.academic_year:
            continue

        specificity = (
            (4 if fs.hostel_id is not None else 0)
            + (2 if fs.room_type is not None else 0)
            + (1 if fs.academic_year is not None else 0)
        )
        prev = by_type.get(fs.fee_type_id)
        if not prev or specificity > prev[0] or (specificity == prev[0] and fs.id > prev[1].id):
            by_type[fs.fee_type_id] = (specificity, fs)

    for _, fs in sorted(by_type.values(), key=lambda pair: pair[1].fee_type_id):
        lines.append((fs.fee_type.name, fs.amount, fs.fee_type_id, fs.id))
    return lines


def generate_student_fees(
    db: Session,
    req: GenerateFeesRequest,
    actor: User,
) -> dict:
    """Preview (dry_run) or atomically generate student fee charges without duplicates."""
    start_d, _ = month_bounds(req.year, req.month)
    due_d = req.due_date or date(req.year, req.month, min(10, calendar.monthrange(req.year, req.month)[1]))

    # Resolve target students
    sq = (
        select(Student)
        .options(joinedload(Student.room), joinedload(Student.hostel))
        .where(Student.is_active == True)
    )
    if req.scope == "HOSTEL":
        if not req.hostel_id:
            raise ValueError("hostel_id is required when scope is HOSTEL.")
        sq = sq.where(Student.hostel_id == req.hostel_id)
    elif req.scope == "YEAR":
        if not req.academic_year:
            raise ValueError("academic_year is required when scope is YEAR.")
        sq = sq.where(Student.academic_year == req.academic_year)
    elif req.scope == "STUDENTS":
        if not req.student_ids:
            raise ValueError("student_ids list is required when scope is STUDENTS.")
        sq = sq.where(Student.id.in_(req.student_ids))

    students = db.execute(sq.order_by(Student.id)).scalars().all()
    if not students:
        return {
            "dry_run": req.dry_run,
            "billing_period_label": format_period_label(req.year, req.month),
            "target_students": 0,
            "already_generated": 0,
            "to_generate": 0,
            "generated_count": 0,
            "total_amount": 0.0,
            "skipped_duplicate_codes": [],
            "preview_sample": [],
        }

    # Resolve structures
    fs_q = (
        select(FeeStructure)
        .options(joinedload(FeeStructure.fee_type))
        .where(FeeStructure.is_active == True)
    )
    if req.fee_structure_ids:
        fs_q = fs_q.where(FeeStructure.id.in_(req.fee_structure_ids))
    structures = db.execute(fs_q).scalars().all()

    # Check existing period & already-generated student fees
    bp_code = f"{req.year:04d}-{req.month:02d}"
    existing_bp = db.execute(
        select(BillingPeriod).where(BillingPeriod.code == bp_code)
    ).scalar_one_or_none()
    existing_student_ids: set[int] = set()
    if existing_bp:
        existing_student_ids = set(
            db.execute(
                select(StudentFee.student_id).where(
                    StudentFee.billing_period_id == existing_bp.id,
                    StudentFee.status != FeeStatus.CANCELLED,
                )
            )
            .scalars()
            .all()
        )

    custom_lines = [
        (ci.label.strip(), to_decimal(ci.amount), ci.fee_type_id, None)
        for ci in (req.custom_items or [])
    ]

    plan: list[tuple[Student, list[tuple[str, Decimal, int | None, int | None]], Decimal]] = []
    skipped_dups: list[str] = []
    total_batch_amount = Decimal("0.00")

    for st in students:
        if st.id in existing_student_ids:
            skipped_dups.append(st.student_code)
            continue
        lines = list(custom_lines) if custom_lines else _match_structures_for_student(st, structures, start_d)
        if not lines:
            continue
        st_total = sum((amt for _, amt, _, _ in lines), Decimal("0.00"))
        plan.append((st, lines, st_total))
        total_batch_amount += st_total

    period_label = format_period_label(req.year, req.month)

    if req.dry_run:
        return {
            "dry_run": True,
            "billing_period_label": period_label,
            "due_date": due_d.isoformat(),
            "target_students": len(students),
            "already_generated": len(skipped_dups),
            "to_generate": len(plan),
            "generated_count": 0,
            "total_amount": float(total_batch_amount),
            "skipped_duplicate_codes": skipped_dups[:25],
            "preview_sample": [
                {
                    "student_code": st.student_code,
                    "student_name": st.full_name,
                    "hostel": st.hostel.name,
                    "room": st.room.room_number if st.room else "-",
                    "total_amount": float(tot),
                    "items": [{"label": lbl, "amount": float(amt)} for lbl, amt, _, _ in lines],
                }
                for st, lines, tot in plan[:8]
            ],
        }

    # Commit generation atomically
    bp = existing_bp or get_or_create_billing_period(db, req.year, req.month, due_d.day)
    if req.due_date:
        due_d = req.due_date
    ref = today_local()
    generated_count = 0

    for st, lines, st_total in plan:
        bal, status = compute_fee_status(st_total, Decimal("0.00"), Decimal("0.00"), due_d, ref)
        sf = StudentFee(
            student_id=st.id,
            billing_period_id=bp.id,
            total_amount=st_total,
            adjustment_amount=Decimal("0.00"),
            paid_amount=Decimal("0.00"),
            balance_amount=bal,
            due_date=due_d,
            status=status,
            notes=req.notes,
            generated_by_id=actor.id,
        )
        db.add(sf)
        db.flush()
        for lbl, amt, ft_id, fs_id in lines:
            db.add(
                StudentFeeItem(
                    student_fee_id=sf.id,
                    fee_type_id=ft_id,
                    fee_structure_id=fs_id,
                    label=lbl,
                    amount=amt,
                )
            )
        if req.send_notifications:
            notify_fee_generated(db, st, sf, bp.label)
        generated_count += 1

    log_audit(
        db,
        actor,
        action="GENERATE_FEES",
        entity_type="BillingPeriod",
        entity_id=bp.id,
        summary=f"Generated {generated_count} fee record(s) for {bp.label} totaling {format_inr(total_batch_amount)}",
        details={
            "scope": req.scope,
            "hostel_id": req.hostel_id,
            "academic_year": req.academic_year,
            "generated_count": generated_count,
            "skipped_duplicates": len(skipped_dups),
            "total_amount": str(total_batch_amount),
        },
    )
    db.commit()

    return {
        "dry_run": False,
        "billing_period_id": bp.id,
        "billing_period_label": bp.label,
        "due_date": due_d.isoformat(),
        "target_students": len(students),
        "already_generated": len(skipped_dups),
        "to_generate": len(plan),
        "generated_count": generated_count,
        "total_amount": float(total_batch_amount),
        "skipped_duplicate_codes": skipped_dups[:25],
    }


def get_student_financial_ledger(db: Session, student_id: int) -> dict | None:
    """Return complete financial ledger for a single student (charges, items, payments, receipts)."""
    student = db.execute(
        select(Student)
        .options(joinedload(Student.hostel), joinedload(Student.room))
        .where(Student.id == student_id)
    ).scalar_one_or_none()
    if not student:
        return None

    fees = (
        db.execute(
            select(StudentFee)
            .options(
                joinedload(StudentFee.billing_period),
                joinedload(StudentFee.items),
                joinedload(StudentFee.payments).joinedload(Payment.receipt),
            )
            .where(StudentFee.student_id == student_id, StudentFee.status != FeeStatus.CANCELLED)
            .order_by(desc(StudentFee.due_date), desc(StudentFee.id))
        )
        .unique()
        .scalars()
        .all()
    )

    ref = today_local()
    total_assigned = Decimal("0.00")
    total_adjustments = Decimal("0.00")
    total_paid = Decimal("0.00")
    total_pending = Decimal("0.00")
    upcoming_due: date | None = None

    fee_records = []
    all_payments = []

    for fee in fees:
        total_assigned += fee.total_amount
        total_adjustments += fee.adjustment_amount
        total_paid += fee.paid_amount
        total_pending += fee.balance_amount
        _, eff_status = compute_fee_status(
            fee.total_amount, fee.adjustment_amount, fee.paid_amount, fee.due_date, ref
        )
        if fee.balance_amount > 0 and (upcoming_due is None or fee.due_date < upcoming_due):
            upcoming_due = fee.due_date

        fee_records.append(
            {
                "id": fee.id,
                "billing_period_id": fee.billing_period_id,
                "billing_period_label": fee.billing_period.label,
                "due_date": fee.due_date.isoformat(),
                "total_amount": float(fee.total_amount),
                "adjustment_amount": float(fee.adjustment_amount),
                "paid_amount": float(fee.paid_amount),
                "balance_amount": float(fee.balance_amount),
                "status": eff_status.value,
                "notes": fee.notes,
                "items": [
                    {"id": it.id, "label": it.label, "amount": float(it.amount)}
                    for it in fee.items
                ],
            }
        )

        for p in sorted(fee.payments, key=lambda x: (x.payment_date, x.id), reverse=True):
            all_payments.append(
                {
                    "id": p.id,
                    "student_fee_id": fee.id,
                    "billing_period_label": fee.billing_period.label,
                    "amount": float(p.amount),
                    "previously_paid": float(p.previously_paid_snapshot),
                    "remaining_balance": float(p.remaining_balance_snapshot),
                    "payment_date": p.payment_date.isoformat(),
                    "payment_mode": p.payment_mode.value,
                    "transaction_ref": p.transaction_ref,
                    "notes": p.notes,
                    "status": p.status.value,
                    "reversal_reason": p.reversal_reason,
                    "receipt_id": p.receipt.id if p.receipt else None,
                    "receipt_number": p.receipt.receipt_number if p.receipt else None,
                    "created_at": p.created_at.isoformat(),
                }
            )

    return {
        "student": {
            "id": student.id,
            "student_code": student.student_code,
            "full_name": student.full_name,
            "email": student.email,
            "phone": student.phone,
            "department": student.department,
            "academic_year": student.academic_year,
            "hostel_id": student.hostel_id,
            "hostel_name": student.hostel.name,
            "hostel_code": student.hostel.code,
            "room_number": student.room.room_number if student.room else "-",
            "room_type": student.room.room_type if student.room else "-",
            "action_restricted": student.action_restricted,
            "restriction_reason": student.restriction_reason,
        },
        "summary": {
            "total_assigned": float(total_assigned),
            "total_adjustments": float(total_adjustments),
            "total_paid": float(total_paid),
            "total_pending": float(total_pending),
            "upcoming_due_date": upcoming_due.isoformat() if upcoming_due else None,
            "overall_status": (
                "PAID"
                if total_pending == 0 and total_assigned > 0
                else (
                    "OVERDUE"
                    if (upcoming_due and upcoming_due < ref and total_pending > 0)
                    else ("PARTIALLY_PAID" if total_paid > 0 and total_pending > 0 else "PENDING")
                )
            ),
        },
        "fees": fee_records,
        "payments": all_payments,
    }
