"""Financial Reports APIs (Admin only): overview, weekly, monthly, yearly, charts, exports."""

from __future__ import annotations

from datetime import date
from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy import desc, select
from sqlalchemy.orm import Session, joinedload

from app.auth import require_admin
from app.database import get_db
from app.models import Expense, StudentFee, TransactionStatus, User
from app.services.export_service import (
    generate_csv_bytes,
    generate_excel_bytes,
    generate_financial_report_pdf,
)
from app.services.fee_service import list_student_fees_paginated
from app.services.report_service import (
    get_expense_category_summary,
    get_financial_overview,
    get_monthly_report,
    get_paid_vs_pending_breakdown,
    get_pending_fee_report,
    get_room_occupancy_and_revenue,
    get_weekly_report,
    get_yearly_report,
)
from app.utils import format_inr

router = APIRouter(prefix="/api/reports", tags=["Financial Reports"])


@router.get("/overview")
def report_overview(
    start_date: date | None = Query(default=None),
    end_date: date | None = Query(default=None),
    hostel_id: int | None = Query(default=None),
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return get_financial_overview(db, start_date, end_date, hostel_id)


@router.get("/weekly")
def report_weekly(
    start_date: date | None = Query(default=None),
    end_date: date | None = Query(default=None),
    hostel_id: int | None = Query(default=None),
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return get_weekly_report(db, start_date, end_date, hostel_id)


@router.get("/monthly")
def report_monthly(
    year: int | None = Query(default=None, ge=2020, le=2035),
    month: int | None = Query(default=None, ge=1, le=12),
    hostel_id: int | None = Query(default=None),
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return get_monthly_report(db, year, month, hostel_id)


@router.get("/yearly")
def report_yearly(
    year: int | None = Query(default=None, ge=2020, le=2035),
    hostel_id: int | None = Query(default=None),
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return get_yearly_report(db, year, hostel_id)


@router.get("/expenses-by-category")
def report_expenses_category(
    start_date: date | None = Query(default=None),
    end_date: date | None = Query(default=None),
    hostel_id: int | None = Query(default=None),
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return get_expense_category_summary(db, start_date, end_date, hostel_id)


@router.get("/paid-vs-pending")
def report_paid_vs_pending(
    billing_period_id: int | None = Query(default=None),
    hostel_id: int | None = Query(default=None),
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return get_paid_vs_pending_breakdown(db, billing_period_id, hostel_id)


@router.get("/pending-fees")
def report_pending_fees(
    billing_period_id: int | None = Query(default=None),
    hostel_id: int | None = Query(default=None),
    status_filter: str | None = Query(default=None, alias="status"),
    search: str | None = Query(default=None),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=15, ge=1, le=200),
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return get_pending_fee_report(
        db,
        billing_period_id=billing_period_id,
        hostel_id=hostel_id,
        status_filter=status_filter,
        search=search,
        page=page,
        page_size=page_size,
    )


@router.get("/room-revenue")
def report_room_revenue(
    billing_period_id: int | None = Query(default=None),
    hostel_id: int | None = Query(default=None),
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return get_room_occupancy_and_revenue(db, billing_period_id, hostel_id)


@router.get("/export")
def export_report(
    report_type: str = Query(default="pending", pattern="^(pending|ledger|expenses|monthly|yearly)$"),
    fmt: str = Query(default="csv", pattern="^(csv|xlsx|pdf)$"),
    billing_period_id: int | None = Query(default=None),
    hostel_id: int | None = Query(default=None),
    start_date: date | None = Query(default=None),
    end_date: date | None = Query(default=None),
    year: int | None = Query(default=None),
    month: int | None = Query(default=None),
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    """Export real database-backed reports in CSV, Excel (.xlsx), or PDF format."""
    overview = get_financial_overview(db, start_date, end_date, hostel_id)
    period_label = f"{overview['start_date']} to {overview['end_date']}"
    title = "HostelFlow Financial Report"
    headers: list[str] = []
    rows: list[list] = []

    if report_type == "pending":
        title = "Pending & Overdue Fee Report"
        data = get_pending_fee_report(
            db, billing_period_id=billing_period_id, hostel_id=hostel_id, page=1, page_size=2000
        )
        headers = ["Student ID", "Student Name", "Hostel", "Room", "Period", "Total (INR)", "Paid (INR)", "Pending (INR)", "Due Date", "Status"]
        rows = [
            [
                r["student_code"], r["student_name"], r["hostel_name"], r["room_number"],
                r["billing_period_label"], f"{r['total_amount']:.2f}", f"{r['paid_amount']:.2f}",
                f"{r['pending_amount']:.2f}", r["due_date"], r["status"],
            ]
            for r in data["items"]
        ]
    elif report_type == "ledger":
        title = "Student Fee Ledger Export"
        # Gather all matching pages cleanly (1000+ students supported)
        all_items = []
        p = 1
        while True:
            chunk = list_student_fees_paginated(
                db, billing_period_id=billing_period_id, hostel_id=hostel_id, page=p, page_size=100
            )
            all_items.extend(chunk["items"])
            if p >= chunk["total_pages"]:
                break
            p += 1
        headers = ["Student ID", "Name", "Department", "Year", "Hostel", "Room", "Total Fee", "Paid", "Balance", "Due Date", "Status"]
        rows = [
            [
                r["student_code"], r["student_name"], r["department"], r["academic_year"],
                r["hostel_name"], r["room_number"], f"{r['total_amount']:.2f}", f"{r['paid_amount']:.2f}",
                f"{r['balance_amount']:.2f}", r["due_date"], r["status"],
            ]
            for r in all_items
        ]
        if chunk.get("billing_period"):
            period_label = chunk["billing_period"]["label"]
    elif report_type == "expenses":
        title = "Expense Ledger Report"
        eq = select(Expense).options(joinedload(Expense.hostel)).where(Expense.status == TransactionStatus.ACTIVE)
        if start_date:
            eq = eq.where(Expense.expense_date >= start_date)
        if end_date:
            eq = eq.where(Expense.expense_date <= end_date)
        if hostel_id:
            eq = eq.where(Expense.hostel_id == hostel_id)
        exps = db.execute(eq.order_by(desc(Expense.expense_date))).scalars().all()
        headers = ["Date", "Category", "Description", "Vendor", "Hostel", "Mode", "Reference", "Amount (INR)"]
        rows = [
            [
                e.expense_date.isoformat(), e.category, e.description, e.vendor_name or "-",
                e.hostel.name if e.hostel else "All Hostels", e.payment_mode.value,
                e.reference_number or "-", f"{float(e.amount):.2f}",
            ]
            for e in exps
        ]
    elif report_type in ("monthly", "yearly"):
        rep = get_yearly_report(db, year, hostel_id) if report_type == "yearly" else get_monthly_report(db, year, month, hostel_id)
        title = f"{'Yearly' if report_type == 'yearly' else 'Monthly'} Financial Summary"
        period_label = str(rep.get("year")) if report_type == "yearly" else rep.get("period_label", period_label)
        overview = {
            "total_fees_assigned": rep["total_assigned"],
            "total_revenue_collected": rep["total_collected"],
            "outstanding_fees": rep.get("outstanding_fees", rep.get("pending_amount", 0)),
            "total_expenses": rep["total_expenses"],
            "net_income": rep["net_income"],
        }
        headers = ["Month", "Income / Collections (INR)", "Expenses (INR)", "Net Income (INR)"]
        rows = [
            [s["full_label"], f"{s['income']:.2f}", f"{s['expenses']:.2f}", f"{s['net']:.2f}"]
            for s in rep["series"]
        ]

    safe_name = f"hostelflow_{report_type}_report"
    if fmt == "csv":
        data_bytes = generate_csv_bytes(headers, rows)
        return Response(
            content=data_bytes,
            media_type="text/csv; charset=utf-8",
            headers={"Content-Disposition": f'attachment; filename="{safe_name}.csv"'},
        )
    if fmt == "xlsx":
        summary_pairs = [
            ("Total Fees Assigned", overview.get("total_fees_assigned", 0)),
            ("Actual Revenue Collected", overview.get("total_revenue_collected", 0)),
            ("Outstanding Fees", overview.get("outstanding_fees", 0)),
            ("Total Expenses", overview.get("total_expenses", 0)),
            ("Net Cash Income", overview.get("net_income", 0)),
        ]
        data_bytes = generate_excel_bytes(
            sheet_title=report_type.title(),
            report_title=title,
            period_label=period_label,
            summary_pairs=summary_pairs,
            headers=headers,
            rows=rows,
        )
        return Response(
            content=data_bytes,
            media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            headers={"Content-Disposition": f'attachment; filename="{safe_name}.xlsx"'},
        )
    if fmt == "pdf":
        # Keep PDF compact for huge exports
        pdf_rows = rows[:250]
        data_bytes = generate_financial_report_pdf(
            title=title,
            period_label=period_label,
            overview=overview,
            rows_title=f"{title} Data" + (f" (First 250 of {len(rows)} rows)" if len(rows) > 250 else ""),
            headers=headers,
            rows=pdf_rows,
        )
        return Response(
            content=data_bytes,
            media_type="application/pdf",
            headers={"Content-Disposition": f'attachment; filename="{safe_name}.pdf"'},
        )
    raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Unsupported format.")
