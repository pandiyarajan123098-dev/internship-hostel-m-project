"""Financial reports service: overview, weekly, monthly, yearly, expenses, pending, room revenue."""

from __future__ import annotations

import calendar
from collections import defaultdict
from datetime import date, timedelta
from decimal import Decimal
from sqlalchemy import asc, desc, func, or_, select
from sqlalchemy.orm import Session, joinedload

from app.models import (
    BillingPeriod,
    Expense,
    FeeStatus,
    Hostel,
    Payment,
    Room,
    Student,
    StudentFee,
    TransactionStatus,
)
from app.services.fee_service import compute_fee_status, get_latest_billing_period
from app.utils import calc_percentage, month_bounds, to_decimal, today_local


def _sum_collections(db: Session, start_d: date, end_d: date, hostel_id: int | None = None) -> tuple[Decimal, int, int]:
    q = (
        select(
            func.coalesce(func.sum(Payment.amount), 0),
            func.count(Payment.id),
            func.count(func.distinct(Payment.student_id)),
        )
        .join(Student, Student.id == Payment.student_id)
        .where(
            Payment.status == TransactionStatus.ACTIVE,
            Payment.payment_date >= start_d,
            Payment.payment_date <= end_d,
        )
    )
    if hostel_id:
        q = q.where(Student.hostel_id == hostel_id)
    amt_paise, tx_count, st_count = db.execute(q).one()
    return to_decimal(amt_paise), int(tx_count), int(st_count)


def _sum_expenses(db: Session, start_d: date, end_d: date, hostel_id: int | None = None) -> tuple[Decimal, int]:
    q = select(
        func.coalesce(func.sum(Expense.amount), 0),
        func.count(Expense.id),
    ).where(
        Expense.status == TransactionStatus.ACTIVE,
        Expense.expense_date >= start_d,
        Expense.expense_date <= end_d,
    )
    if hostel_id:
        q = q.where(Expense.hostel_id == hostel_id)
    amt_paise, tx_count = db.execute(q).one()
    return to_decimal(amt_paise), int(tx_count)


def _sum_fees_assigned_in_range(db: Session, start_d: date, end_d: date, hostel_id: int | None = None) -> tuple[Decimal, Decimal]:
    """Return (net_assigned, outstanding_pending) for billing periods overlapping [start_d, end_d]."""
    q = (
        select(
            func.coalesce(func.sum(StudentFee.total_amount - StudentFee.adjustment_amount), 0),
            func.coalesce(func.sum(StudentFee.balance_amount), 0),
        )
        .join(BillingPeriod, BillingPeriod.id == StudentFee.billing_period_id)
        .join(Student, Student.id == StudentFee.student_id)
        .where(
            StudentFee.status != FeeStatus.CANCELLED,
            BillingPeriod.start_date <= end_d,
            BillingPeriod.end_date >= start_d,
        )
    )
    if hostel_id:
        q = q.where(Student.hostel_id == hostel_id)
    assigned_p, bal_p = db.execute(q).one()
    return to_decimal(assigned_p), to_decimal(bal_p)


def get_financial_overview(
    db: Session,
    start_d: date | None = None,
    end_d: date | None = None,
    hostel_id: int | None = None,
) -> dict:
    """High-level overview separating assigned fees, actual collections, expenses, and net income."""
    today = today_local()
    if not start_d or not end_d:
        bp = get_latest_billing_period(db)
        if bp:
            start_d, end_d = bp.start_date, bp.end_date
        else:
            start_d, end_d = month_bounds(today.year, today.month)

    collected, pay_count, paid_students = _sum_collections(db, start_d, end_d, hostel_id)
    expenses, exp_count = _sum_expenses(db, start_d, end_d, hostel_id)
    assigned, outstanding = _sum_fees_assigned_in_range(db, start_d, end_d, hostel_id)
    net_income = collected - expenses
    collection_pct = calc_percentage(collected, assigned, 1)

    # Previous equal-length window delta
    span_days = max(1, (end_d - start_d).days + 1)
    prev_end = start_d - timedelta(days=1)
    prev_start = prev_end - timedelta(days=span_days - 1)
    prev_collected, _, _ = _sum_collections(db, prev_start, prev_end, hostel_id)
    rev_growth = (
        calc_percentage(collected - prev_collected, prev_collected, 1)
        if prev_collected > 0
        else (100.0 if collected > 0 else 0.0)
    )

    # Overdue student count across active records in range
    overdue_q = (
        select(func.count(func.distinct(StudentFee.student_id)))
        .join(Student, Student.id == StudentFee.student_id)
        .where(
            StudentFee.status != FeeStatus.CANCELLED,
            StudentFee.balance_amount > 0,
            StudentFee.due_date < today,
        )
    )
    if hostel_id:
        overdue_q = overdue_q.where(Student.hostel_id == hostel_id)
    overdue_students = int(db.execute(overdue_q).scalar_one())

    return {
        "start_date": start_d.isoformat(),
        "end_date": end_d.isoformat(),
        "total_revenue_collected": float(collected),
        "total_fees_assigned": float(assigned),
        "outstanding_fees": float(outstanding),
        "total_expenses": float(expenses),
        "net_income": float(net_income),
        "collection_percentage": collection_pct,
        "revenue_growth_pct": rev_growth,
        "payment_transactions": pay_count,
        "students_who_paid": paid_students,
        "expense_transactions": exp_count,
        "overdue_students": overdue_students,
    }


def get_weekly_report(
    db: Session,
    start_d: date | None = None,
    end_d: date | None = None,
    hostel_id: int | None = None,
) -> dict:
    """Weekly report with daily collection & expense bar chart breakdown."""
    today = today_local()
    if not end_d:
        end_d = today
    if not start_d:
        start_d = end_d - timedelta(days=6)
    if start_d > end_d:
        start_d, end_d = end_d, start_d
    # Cap range at 31 days for crisp daily chart
    if (end_d - start_d).days > 30:
        start_d = end_d - timedelta(days=30)

    pay_q = (
        select(Payment.payment_date, func.sum(Payment.amount), func.count(Payment.id), func.count(func.distinct(Payment.student_id)))
        .join(Student, Student.id == Payment.student_id)
        .where(
            Payment.status == TransactionStatus.ACTIVE,
            Payment.payment_date >= start_d,
            Payment.payment_date <= end_d,
        )
        .group_by(Payment.payment_date)
    )
    exp_q = (
        select(Expense.expense_date, func.sum(Expense.amount), func.count(Expense.id))
        .where(
            Expense.status == TransactionStatus.ACTIVE,
            Expense.expense_date >= start_d,
            Expense.expense_date <= end_d,
        )
        .group_by(Expense.expense_date)
    )
    if hostel_id:
        pay_q = pay_q.where(Student.hostel_id == hostel_id)
        exp_q = exp_q.where(Expense.hostel_id == hostel_id)

    pay_map = {r[0]: (to_decimal(r[1]), int(r[2]), int(r[3])) for r in db.execute(pay_q).all()}
    exp_map = {r[0]: (to_decimal(r[1]), int(r[2])) for r in db.execute(exp_q).all()}

    daily = []
    cur = start_d
    while cur <= end_d:
        inc, pcnt, scnt = pay_map.get(cur, (Decimal("0.00"), 0, 0))
        exp, ecnt = exp_map.get(cur, (Decimal("0.00"), 0))
        daily.append(
            {
                "date": cur.isoformat(),
                "label": cur.strftime("%a %d"),
                "income": float(inc),
                "expenses": float(exp),
                "net": float(inc - exp),
                "payments_count": pcnt,
                "students_paid": scnt,
                "expense_count": ecnt,
            }
        )
        cur += timedelta(days=1)

    total_col, pay_tx, paid_st = _sum_collections(db, start_d, end_d, hostel_id)
    total_exp, exp_tx = _sum_expenses(db, start_d, end_d, hostel_id)
    _, pending = _sum_fees_assigned_in_range(db, start_d, end_d, hostel_id)

    return {
        "mode": "weekly",
        "start_date": start_d.isoformat(),
        "end_date": end_d.isoformat(),
        "total_collected": float(total_col),
        "total_expenses": float(total_exp),
        "net_income": float(total_col - total_exp),
        "pending_amount": float(pending),
        "payment_count": pay_tx,
        "students_paid": paid_st,
        "expense_count": exp_tx,
        "series": daily,
    }


def get_monthly_report(
    db: Session,
    year: int | None = None,
    month: int | None = None,
    hostel_id: int | None = None,
) -> dict:
    """Monthly report with period totals and weekly/daily breakdown + 12-month comparison."""
    bp = None
    if year and month:
        bp = db.execute(
            select(BillingPeriod).where(BillingPeriod.year == year, BillingPeriod.month == month)
        ).scalar_one_or_none()
        start_d, end_d = month_bounds(year, month)
    else:
        bp = get_latest_billing_period(db)
        if bp:
            year, month = bp.year, bp.month
            start_d, end_d = bp.start_date, bp.end_date
        else:
            today = today_local()
            year, month = today.year, today.month
            start_d, end_d = month_bounds(year, month)

    collected, pay_tx, paid_st = _sum_collections(db, start_d, end_d, hostel_id)
    expenses, exp_tx = _sum_expenses(db, start_d, end_d, hostel_id)

    assigned = Decimal("0.00")
    pending = Decimal("0.00")
    students_paid_period = 0
    students_pending_period = 0
    partially_paid_amt = Decimal("0.00")
    unpaid_amt = Decimal("0.00")

    if bp:
        fq = (
            select(StudentFee.total_amount, StudentFee.adjustment_amount, StudentFee.paid_amount, StudentFee.balance_amount)
            .join(Student, Student.id == StudentFee.student_id)
            .where(StudentFee.billing_period_id == bp.id, StudentFee.status != FeeStatus.CANCELLED)
        )
        if hostel_id:
            fq = fq.where(Student.hostel_id == hostel_id)
        for tot, adj, paid, bal in db.execute(fq).all():
            assigned += tot - adj
            pending += bal
            if bal == 0:
                students_paid_period += 1
            else:
                students_pending_period += 1
                if paid > 0:
                    partially_paid_amt += bal
                else:
                    unpaid_amt += bal

    # 12-month series for the selected year
    yr_series = _build_year_monthly_series(db, year, hostel_id)

    return {
        "mode": "monthly",
        "year": year,
        "month": month,
        "period_label": f"{calendar.month_name[month]} {year}",
        "start_date": start_d.isoformat(),
        "end_date": end_d.isoformat(),
        "total_assigned": float(assigned),
        "total_collected": float(collected),
        "pending_amount": float(pending),
        "partially_paid_amount": float(partially_paid_amt),
        "unpaid_amount": float(unpaid_amt),
        "total_expenses": float(expenses),
        "net_income": float(collected - expenses),
        "collection_percentage": calc_percentage(collected, assigned, 1),
        "students_paid": students_paid_period if bp else paid_st,
        "students_pending": students_pending_period,
        "payment_count": pay_tx,
        "expense_count": exp_tx,
        "series": yr_series,
    }


def _build_year_monthly_series(db: Session, year: int, hostel_id: int | None = None) -> list[dict]:
    y_start = date(year, 1, 1)
    y_end = date(year, 12, 31)

    pay_q = (
        select(Payment.payment_date, Payment.amount)
        .join(Student, Student.id == Payment.student_id)
        .where(
            Payment.status == TransactionStatus.ACTIVE,
            Payment.payment_date >= y_start,
            Payment.payment_date <= y_end,
        )
    )
    exp_q = select(Expense.expense_date, Expense.amount).where(
        Expense.status == TransactionStatus.ACTIVE,
        Expense.expense_date >= y_start,
        Expense.expense_date <= y_end,
    )
    if hostel_id:
        pay_q = pay_q.where(Student.hostel_id == hostel_id)
        exp_q = exp_q.where(Expense.hostel_id == hostel_id)

    inc_by_m: dict[int, Decimal] = defaultdict(lambda: Decimal("0.00"))
    exp_by_m: dict[int, Decimal] = defaultdict(lambda: Decimal("0.00"))

    for d, amt in db.execute(pay_q).all():
        inc_by_m[d.month] += amt
    for d, amt in db.execute(exp_q).all():
        exp_by_m[d.month] += amt

    series = []
    for m in range(1, 13):
        inc = inc_by_m[m]
        exp = exp_by_m[m]
        series.append(
            {
                "month": m,
                "label": calendar.month_abbr[m],
                "full_label": f"{calendar.month_name[m]} {year}",
                "income": float(inc),
                "expenses": float(exp),
                "net": float(inc - exp),
            }
        )
    return series


def get_yearly_report(
    db: Session,
    year: int | None = None,
    hostel_id: int | None = None,
) -> dict:
    """Yearly report with 12-month collection/expense series and YoY comparison."""
    year = year or today_local().year
    y_start = date(year, 1, 1)
    y_end = date(year, 12, 31)

    collected, pay_tx, paid_st = _sum_collections(db, y_start, y_end, hostel_id)
    expenses, exp_tx = _sum_expenses(db, y_start, y_end, hostel_id)
    assigned, outstanding = _sum_fees_assigned_in_range(db, y_start, y_end, hostel_id)

    # YoY comparison (if prior year has data)
    prev_start, prev_end = date(year - 1, 1, 1), date(year - 1, 12, 31)
    prev_col, _, _ = _sum_collections(db, prev_start, prev_end, hostel_id)
    prev_exp, _ = _sum_expenses(db, prev_start, prev_end, hostel_id)
    yoy_available = prev_col > 0 or prev_exp > 0

    return {
        "mode": "yearly",
        "year": year,
        "total_assigned": float(assigned),
        "total_collected": float(collected),
        "total_expenses": float(expenses),
        "net_income": float(collected - expenses),
        "outstanding_fees": float(outstanding),
        "collection_percentage": calc_percentage(collected, assigned, 1),
        "payment_count": pay_tx,
        "students_paid": paid_st,
        "expense_count": exp_tx,
        "yoy_comparison": {
            "available": yoy_available,
            "previous_year": year - 1,
            "previous_collected": float(prev_col),
            "previous_expenses": float(prev_exp),
            "previous_net_income": float(prev_col - prev_exp),
            "collection_growth_pct": calc_percentage(collected - prev_col, prev_col, 1) if prev_col > 0 else 0.0,
        },
        "series": _build_year_monthly_series(db, year, hostel_id),
    }


def get_expense_category_summary(
    db: Session,
    start_d: date | None = None,
    end_d: date | None = None,
    hostel_id: int | None = None,
) -> dict:
    """Category-wise expense breakdown from actual active Expense records."""
    today = today_local()
    if not start_d or not end_d:
        start_d, end_d = month_bounds(today.year, today.month)

    q = (
        select(
            Expense.category,
            func.coalesce(func.sum(Expense.amount), 0),
            func.count(Expense.id),
        )
        .where(
            Expense.status == TransactionStatus.ACTIVE,
            Expense.expense_date >= start_d,
            Expense.expense_date <= end_d,
        )
        .group_by(Expense.category)
        .order_by(desc(func.sum(Expense.amount)))
    )
    if hostel_id:
        q = q.where(Expense.hostel_id == hostel_id)

    rows = db.execute(q).all()
    total_dec = sum((to_decimal(r[1]) for r in rows), Decimal("0.00"))

    categories = []
    for cat, amt_p, cnt in rows:
        amt = to_decimal(amt_p)
        categories.append(
            {
                "category": cat,
                "amount": float(amt),
                "count": int(cnt),
                "percentage": calc_percentage(amt, total_dec, 1),
            }
        )

    return {
        "start_date": start_d.isoformat(),
        "end_date": end_d.isoformat(),
        "total_expenses": float(total_dec),
        "categories": categories,
    }


def get_paid_vs_pending_breakdown(
    db: Session,
    billing_period_id: int | None = None,
    hostel_id: int | None = None,
) -> dict:
    """Amount & count comparison of Paid, Partially Paid, Pending, and Overdue."""
    bp = db.get(BillingPeriod, billing_period_id) if billing_period_id else get_latest_billing_period(db)
    if not bp:
        return {"billing_period_label": None, "paid_amount": 0, "partially_paid_balance": 0, "unpaid_balance": 0, "overdue_balance": 0}

    ref = today_local()
    q = (
        select(StudentFee.paid_amount, StudentFee.balance_amount, StudentFee.due_date)
        .join(Student, Student.id == StudentFee.student_id)
        .where(StudentFee.billing_period_id == bp.id, StudentFee.status != FeeStatus.CANCELLED)
    )
    if hostel_id:
        q = q.where(Student.hostel_id == hostel_id)

    paid_amt = Decimal("0.00")
    partial_bal = Decimal("0.00")
    unpaid_bal = Decimal("0.00")
    overdue_bal = Decimal("0.00")

    for paid, bal, due_d in db.execute(q).all():
        paid_amt += paid
        if bal > 0:
            if paid > 0:
                partial_bal += bal
            else:
                unpaid_bal += bal
            if due_d < ref:
                overdue_bal += bal

    return {
        "billing_period_id": bp.id,
        "billing_period_label": bp.label,
        "paid_amount": float(paid_amt),
        "partially_paid_balance": float(partial_bal),
        "unpaid_balance": float(unpaid_bal),
        "overdue_balance": float(overdue_bal),
        "total_pending": float(partial_bal + unpaid_bal),
    }


def get_pending_fee_report(
    db: Session,
    *,
    billing_period_id: int | None = None,
    hostel_id: int | None = None,
    status_filter: str | None = None,
    search: str | None = None,
    page: int = 1,
    page_size: int = 20,
) -> dict:
    """Paginated pending/overdue fee report for Admin."""
    ref = today_local()
    page = max(1, page)
    page_size = min(max(1, page_size), 200)

    q = (
        select(StudentFee)
        .join(Student, Student.id == StudentFee.student_id)
        .join(Hostel, Hostel.id == Student.hostel_id)
        .outerjoin(Room, Room.id == Student.room_id)
        .join(BillingPeriod, BillingPeriod.id == StudentFee.billing_period_id)
        .where(StudentFee.status != FeeStatus.CANCELLED, StudentFee.balance_amount > 0)
    )
    if billing_period_id:
        q = q.where(StudentFee.billing_period_id == billing_period_id)
    if hostel_id:
        q = q.where(Student.hostel_id == hostel_id)
    if search:
        term = f"%{search.strip()}%"
        q = q.where(
            or_(
                Student.full_name.ilike(term),
                Student.student_code.ilike(term),
                Room.room_number.ilike(term),
            )
        )
    if status_filter:
        sf = status_filter.upper()
        if sf == "OVERDUE":
            q = q.where(StudentFee.due_date < ref)
        elif sf == "PARTIALLY_PAID":
            q = q.where(StudentFee.paid_amount > 0)
        elif sf == "PENDING":
            q = q.where(StudentFee.paid_amount == 0, StudentFee.due_date >= ref)

    total = db.execute(select(func.count()).select_from(q.subquery())).scalar_one()
    sum_bal_paise = db.execute(
        select(func.coalesce(func.sum(q.subquery().c.balance_amount), 0))
    ).scalar_one()

    rows = (
        db.execute(
            q.options(
                joinedload(StudentFee.student).joinedload(Student.hostel),
                joinedload(StudentFee.student).joinedload(Student.room),
                joinedload(StudentFee.billing_period),
            )
            .order_by(asc(StudentFee.due_date), desc(StudentFee.balance_amount))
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
        _, eff_status = compute_fee_status(
            fee.total_amount, fee.adjustment_amount, fee.paid_amount, fee.due_date, ref
        )
        items.append(
            {
                "id": fee.id,
                "student_id": st.id,
                "student_code": st.student_code,
                "student_name": st.full_name,
                "hostel_name": st.hostel.name,
                "room_number": st.room.room_number if st.room else "-",
                "billing_period_label": fee.billing_period.label,
                "total_amount": float(fee.total_amount),
                "paid_amount": float(fee.paid_amount),
                "pending_amount": float(fee.balance_amount),
                "due_date": fee.due_date.isoformat(),
                "status": eff_status.value,
            }
        )

    return {
        "items": items,
        "total": int(total),
        "total_pending_amount": float(to_decimal(sum_bal_paise)),
        "page": page,
        "page_size": page_size,
        "total_pages": max(1, (int(total) + page_size - 1) // page_size),
    }


def get_room_occupancy_and_revenue(
    db: Session,
    billing_period_id: int | None = None,
    hostel_id: int | None = None,
) -> dict:
    """Room occupancy and collected revenue by room type (Single, Shared, Dormitory)."""
    bp = db.get(BillingPeriod, billing_period_id) if billing_period_id else get_latest_billing_period(db)

    rm_q = select(Room)
    if hostel_id:
        rm_q = rm_q.where(Room.hostel_id == hostel_id)
    rooms = db.execute(rm_q).scalars().all()

    st_q = select(Room.room_type, func.count(Student.id)).join(Room, Room.id == Student.room_id).where(Student.is_active == True)
    if hostel_id:
        st_q = st_q.where(Student.hostel_id == hostel_id)
    st_q = st_q.group_by(Room.room_type)
    occ_beds_by_type = {rt: int(cnt) for rt, cnt in db.execute(st_q).all()}

    rev_by_type: dict[str, Decimal] = defaultdict(lambda: Decimal("0.00"))
    if bp:
        rv_q = (
            select(Room.room_type, func.coalesce(func.sum(StudentFee.paid_amount), 0))
            .join(Student, Student.id == StudentFee.student_id)
            .join(Room, Room.id == Student.room_id)
            .where(StudentFee.billing_period_id == bp.id, StudentFee.status != FeeStatus.CANCELLED)
        )
        if hostel_id:
            rv_q = rv_q.where(Student.hostel_id == hostel_id)
        rv_q = rv_q.group_by(Room.room_type)
        for rt, amt_p in db.execute(rv_q).all():
            rev_by_type[rt] = to_decimal(amt_p)

    # Room counts by type
    total_rooms = len(rooms)
    total_capacity = sum(r.capacity for r in rooms)
    occupied_room_ids_q = select(func.distinct(Student.room_id)).where(Student.is_active == True, Student.room_id.is_not(None))
    if hostel_id:
        occupied_room_ids_q = occupied_room_ids_q.where(Student.hostel_id == hostel_id)
    occupied_room_ids = set(db.execute(occupied_room_ids_q).scalars().all())
    occupied_rooms = sum(1 for r in rooms if r.id in occupied_room_ids)

    by_type_rooms: dict[str, list[Room]] = defaultdict(list)
    for r in rooms:
        by_type_rooms[r.room_type].append(r)

    breakdown = []
    for rt, rlist in sorted(by_type_rooms.items()):
        cap = sum(r.capacity for r in rlist)
        beds_used = occ_beds_by_type.get(rt, 0)
        breakdown.append(
            {
                "room_type": rt,
                "rooms_count": len(rlist),
                "occupied_rooms": sum(1 for r in rlist if r.id in occupied_room_ids),
                "capacity": cap,
                "occupied_beds": beds_used,
                "occupancy_pct": calc_percentage(beds_used, cap, 1),
                "revenue": float(rev_by_type[rt]),
            }
        )

    return {
        "total_rooms": total_rooms,
        "occupied_rooms": occupied_rooms,
        "available_rooms": max(0, total_rooms - occupied_rooms),
        "total_beds": total_capacity,
        "occupied_beds": sum(occ_beds_by_type.values()),
        "occupancy_pct": calc_percentage(occupied_rooms, total_rooms, 1),
        "breakdown": breakdown,
    }
