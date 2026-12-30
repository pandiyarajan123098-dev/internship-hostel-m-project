"""Comprehensive verification suite covering all 16 HostelFlow requirements."""

from __future__ import annotations

import asyncio
import os
import tempfile
from datetime import date, timedelta
from decimal import Decimal
from pathlib import Path

import httpx
import pytest

# Use an isolated temporary database so tests never pollute local dev data
_TMP_DIR = tempfile.TemporaryDirectory()
os.environ["HOSTELFLOW_DB_PATH"] = str(Path(_TMP_DIR.name) / "test_hostelflow.db")
os.environ["DATABASE_URL"] = f"sqlite:///{(Path(_TMP_DIR.name) / 'test_hostelflow.db').as_posix()}"

from app.main import app  # noqa: E402
from app.database import SessionLocal, init_db  # noqa: E402
from app.models import AuditLog, BillingPeriod, Expense, Student, StudentFee, StudentFeeItem  # noqa: E402
from app.seed import seed_database  # noqa: E402
from sqlalchemy import select, func  # noqa: E402


class _ASGISyncClient:
    """Thin sync wrapper around httpx.ASGITransport (avoids Starlette TestClient portal deadlock on Py3.13 Win)."""

    def __init__(self, asgi_app):
        self._app = asgi_app

    def request(self, method: str, url: str, **kwargs) -> httpx.Response:
        async def _run():
            transport = httpx.ASGITransport(app=self._app)
            async with httpx.AsyncClient(transport=transport, base_url="http://testserver") as ac:
                return await ac.request(method, url, **kwargs)

        return asyncio.run(_run())

    def get(self, url: str, **kwargs) -> httpx.Response:
        return self.request("GET", url, **kwargs)

    def post(self, url: str, **kwargs) -> httpx.Response:
        return self.request("POST", url, **kwargs)

    def patch(self, url: str, **kwargs) -> httpx.Response:
        return self.request("PATCH", url, **kwargs)


@pytest.fixture(scope="session")
def client():
    init_db()
    seed_database()
    return _ASGISyncClient(app)


def _login(client: _ASGISyncClient, email: str, password: str) -> dict:
    r = client.post("/api/auth/login", json={"email": email, "password": password})
    assert r.status_code == 200, r.text
    token = r.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture(scope="session")
def admin_hdr(client):
    return _login(client, "admin@hostelflow.edu", "Admin@123")


@pytest.fixture(scope="session")
def warden_a_hdr(client):
    return _login(client, "warden.blocka@hostelflow.edu", "Warden@123")


@pytest.fixture(scope="session")
def student1_hdr(client):
    return _login(client, "student@hostelflow.edu", "Student@123")


@pytest.fixture(scope="session")
def student2_hdr(client):
    return _login(client, "stu1002@hostelflow.edu", "Student@123")


def test_01_bulk_generate_1000_plus_and_prevent_duplicates(client, admin_hdr):
    # Pick a fresh future month (2027-01) so we test full 1,050 student generation
    preview = client.post(
        "/api/fees/generate",
        headers=admin_hdr,
        json={"year": 2027, "month": 1, "due_date": "2027-01-10", "scope": "ALL", "dry_run": True},
    )
    assert preview.status_code == 200, preview.text
    pdata = preview.json()
    assert pdata["target_students"] == 1050
    assert pdata["to_generate"] == 1050
    assert pdata["already_generated"] == 0

    gen = client.post(
        "/api/fees/generate",
        headers=admin_hdr,
        json={"year": 2027, "month": 1, "due_date": "2027-01-10", "scope": "ALL", "dry_run": False, "send_notifications": True},
    )
    assert gen.status_code == 200, gen.text
    gdata = gen.json()
    assert gdata["generated_count"] == 1050
    assert gdata["total_amount"] > 0

    # Re-running generation for same month MUST skip all 1,050 duplicates
    dup = client.post(
        "/api/fees/generate",
        headers=admin_hdr,
        json={"year": 2027, "month": 1, "due_date": "2027-01-10", "scope": "ALL", "dry_run": False},
    )
    assert dup.status_code == 200
    assert dup.json()["generated_count"] == 0
    assert dup.json()["already_generated"] == 1050


def test_02_to_08_payments_partial_multiple_idempotency_receipt_reversal(client, admin_hdr):
    # Find Jan 2027 billing period
    meta = client.get("/api/fees/meta", headers=admin_hdr).json()
    jan27 = next(p for p in meta["billing_periods"] if p["code"] == "2027-01")
    ledger = client.get(f"/api/fees/ledger?billing_period_id={jan27['id']}&page_size=5", headers=admin_hdr).json()
    assert ledger["total"] == 1050
    fee1, fee2 = ledger["items"][0], ledger["items"][1]

    # Check initial PENDING status (future due date 2027-01-10)
    assert fee1["status"] == "PENDING"
    total1 = Decimal(str(fee1["total_amount"]))

    # Record PARTIAL payment
    part1 = Decimal("1500.00")
    p1 = client.post(
        "/api/payments",
        headers=admin_hdr,
        json={
            "student_fee_id": fee1["id"],
            "amount": str(part1),
            "payment_date": "2026-12-28",
            "payment_mode": "UPI",
            "transaction_ref": "TEST-UPI-UNIQUE-001",
            "idempotency_key": "idem-test-part-001",
        },
    )
    assert p1.status_code == 201, p1.text
    p1d = p1.json()
    assert p1d["current_fee_status"] == "PARTIALLY_PAID"
    assert Decimal(str(p1d["remaining_balance"])) == total1 - part1
    assert p1d["receipt_number"].startswith("REC-")

    # Idempotency replay MUST return existing payment without charging twice
    replay = client.post(
        "/api/payments",
        headers=admin_hdr,
        json={
            "student_fee_id": fee1["id"],
            "amount": str(part1),
            "payment_date": "2026-12-28",
            "payment_mode": "UPI",
            "transaction_ref": "TEST-UPI-UNIQUE-001",
            "idempotency_key": "idem-test-part-001",
        },
    )
    assert replay.status_code == 201
    assert replay.json()["id"] == p1d["id"]
    assert replay.json()["idempotent_replay"] is True

    # Duplicate transaction ref with DIFFERENT idempotency key MUST be rejected (409)
    dup_ref = client.post(
        "/api/payments",
        headers=admin_hdr,
        json={
            "student_fee_id": fee2["id"],
            "amount": "500.00",
            "payment_date": "2026-12-28",
            "payment_mode": "UPI",
            "transaction_ref": "TEST-UPI-UNIQUE-001",
            "idempotency_key": "idem-test-dup-ref-002",
        },
    )
    assert dup_ref.status_code == 409

    # Overpayment MUST be rejected (409)
    over = client.post(
        "/api/payments",
        headers=admin_hdr,
        json={
            "student_fee_id": fee1["id"],
            "amount": str(total1),
            "payment_date": "2026-12-28",
            "payment_mode": "CASH",
            "idempotency_key": "idem-test-over-003",
        },
    )
    assert over.status_code == 409

    # Second (final) payment against SAME billing period -> PAID
    rem = total1 - part1
    p2 = client.post(
        "/api/payments",
        headers=admin_hdr,
        json={
            "student_fee_id": fee1["id"],
            "amount": str(rem),
            "payment_date": "2026-12-28",
            "payment_mode": "BANK_TRANSFER",
            "transaction_ref": "TEST-NEFT-UNIQUE-002",
            "idempotency_key": "idem-test-final-004",
        },
    )
    assert p2.status_code == 201, p2.text
    p2d = p2.json()
    assert p2d["current_fee_status"] == "PAID"
    assert Decimal(str(p2d["remaining_balance"])) == Decimal("0.00")

    # Verify receipt JSON & real PDF bytes
    rcpt_id = p2d["receipt_id"]
    rj = client.get(f"/api/payments/receipts/{rcpt_id}", headers=admin_hdr)
    assert rj.status_code == 200
    assert Decimal(str(rj.json()["previously_paid"])) == part1
    assert Decimal(str(rj.json()["current_payment"])) == rem

    pdf = client.get(f"/api/payments/receipts/{rcpt_id}/pdf", headers=admin_hdr)
    assert pdf.status_code == 200
    assert pdf.headers["content-type"] == "application/pdf"
    assert pdf.content.startswith(b"%PDF")

    # Full payment on fee2, then test non-destructive reversal
    full2 = client.post(
        "/api/payments",
        headers=admin_hdr,
        json={
            "student_fee_id": fee2["id"],
            "amount": f"{fee2['total_amount']:.2f}",
            "payment_date": "2026-12-28",
            "payment_mode": "CASH",
            "idempotency_key": "idem-test-full-fee2",
        },
    )
    assert full2.status_code == 201
    assert full2.json()["current_fee_status"] == "PAID"

    rev = client.post(
        f"/api/payments/{full2.json()['id']}/reverse",
        headers=admin_hdr,
        json={"reason": "Counter entry correction test"},
    )
    assert rev.status_code == 200
    assert rev.json()["status"] == "REVERSED"
    assert rev.json()["current_fee_status"] == "PENDING"
    assert Decimal(str(rev.json()["current_fee_balance"])) == Decimal(str(fee2["total_amount"]))


def test_09_student_privacy_isolation(client, student1_hdr, student2_hdr):
    # Student CAN access own fees
    s1 = client.get("/api/portal/student/me/fees", headers=student1_hdr)
    assert s1.status_code == 200
    assert s1.json()["student"]["student_code"] == "STU-1001"

    # Student CANNOT access Admin or Warden endpoints
    assert client.get("/api/fees/dashboard", headers=student1_hdr).status_code == 403
    assert client.get("/api/fees/ledger", headers=student1_hdr).status_code == 403
    assert client.get("/api/reports/overview", headers=student1_hdr).status_code == 403
    assert client.get("/api/expenses", headers=student1_hdr).status_code == 403
    assert client.get("/api/portal/warden/summary", headers=student1_hdr).status_code == 403

    # Student 2 CANNOT access Student 1's receipt
    s1_payments = s1.json()["payments"]
    assert len(s1_payments) > 0
    s1_rcpt_id = s1_payments[0]["receipt_id"]
    assert client.get(f"/api/payments/receipts/{s1_rcpt_id}", headers=student1_hdr).status_code == 200
    assert client.get(f"/api/payments/receipts/{s1_rcpt_id}", headers=student2_hdr).status_code == 403


def test_10_warden_restrictions_and_hostel_scoping(client, warden_a_hdr, admin_hdr):
    # Warden CAN view own hostel summary & students
    ws = client.get("/api/portal/warden/summary", headers=warden_a_hdr)
    assert ws.status_code == 200
    assert ws.json()["hostel"]["code"] == "BLK-A"

    wst = client.get("/api/portal/warden/students", headers=warden_a_hdr)
    assert wst.status_code == 200
    for item in wst.json()["items"]:
        assert "Kaveri" in item["hostel_name"]

    # Warden CANNOT access Admin-only financial APIs
    assert client.get("/api/fees/structures", headers=warden_a_hdr).status_code == 403
    assert client.post("/api/fees/structures", headers=warden_a_hdr, json={}).status_code == 403
    assert client.post("/api/fees/generate", headers=warden_a_hdr, json={"year": 2028, "month": 1}).status_code == 403
    assert client.post("/api/payments", headers=warden_a_hdr, json={}).status_code == 403
    assert client.get("/api/expenses", headers=warden_a_hdr).status_code == 403
    assert client.get("/api/reports/overview", headers=warden_a_hdr).status_code == 403
    assert client.get("/api/reports/yearly", headers=warden_a_hdr).status_code == 403

    # Warden CANNOT view a student assigned to Block B
    db = SessionLocal()
    try:
        other_stu = db.execute(select(Student).where(Student.hostel_id != 1)).scalars().first()
        other_id = other_stu.id
    finally:
        db.close()
    assert client.get(f"/api/portal/warden/students/{other_id}", headers=warden_a_hdr).status_code == 403


def test_11_fee_structure_edit_preserves_history(client, admin_hdr):
    structs = client.get("/api/fees/structures", headers=admin_hdr).json()
    mess = next(s for s in structs if "Mess" in s["name"])
    old_amt = mess["amount"]

    # Capture existing StudentFee total before edit
    db = SessionLocal()
    try:
        sample_fee = db.execute(select(StudentFee)).scalars().first()
        before_total = sample_fee.total_amount
        sample_id = sample_fee.id
    finally:
        db.close()

    upd = client.patch(
        f"/api/fees/structures/{mess['id']}",
        headers=admin_hdr,
        json={"amount": old_amt + 500},
    )
    assert upd.status_code == 200
    assert upd.json()["version"] == mess["version"] + 1

    db = SessionLocal()
    try:
        after_fee = db.get(StudentFee, sample_id)
        assert after_fee.total_amount == before_total
    finally:
        db.close()

    # Restore original structure amount
    client.patch(f"/api/fees/structures/{mess['id']}", headers=admin_hdr, json={"amount": old_amt})


def test_12_to_15_reports_expenses_exports(client, admin_hdr):
    # Weekly, Monthly, Yearly
    wk = client.get("/api/reports/weekly", headers=admin_hdr)
    assert wk.status_code == 200 and len(wk.json()["series"]) >= 7

    mo = client.get("/api/reports/monthly", headers=admin_hdr)
    assert mo.status_code == 200 and len(mo.json()["series"]) == 12
    assert mo.json()["net_income"] == pytest.approx(mo.json()["total_collected"] - mo.json()["total_expenses"], abs=0.02)

    yr = client.get("/api/reports/yearly", headers=admin_hdr)
    assert yr.status_code == 200 and len(yr.json()["series"]) == 12
    assert yr.json()["yoy_comparison"]["available"] is True

    # Dashboard metrics separation check
    dash = client.get("/api/fees/dashboard", headers=admin_hdr).json()
    assert dash["fully_paid_students"] + dash["partially_paid_students"] + dash["unpaid_students"] == dash["total_students"]
    expected_comp = round((dash["fully_paid_students"] / dash["total_students"]) * 100, 1)
    assert dash["completion_percentage"] == expected_comp

    # Expense create & reverse
    ec = client.post(
        "/api/expenses",
        headers=admin_hdr,
        json={
            "category": "Maintenance",
            "description": "Pytest water motor repair",
            "amount": "1250.50",
            "expense_date": "2026-12-28",
            "payment_mode": "UPI",
            "reference_number": "EXP-TEST-999",
        },
    )
    assert ec.status_code == 201
    exp_id = ec.json()["id"]
    er = client.post(f"/api/expenses/{exp_id}/reverse", headers=admin_hdr, json={"reason": "Test reversal check"})
    assert er.status_code == 200 and er.json()["status"] == "REVERSED"

    # Exports: CSV, XLSX, PDF
    csv_res = client.get("/api/reports/export?report_type=pending&fmt=csv", headers=admin_hdr)
    assert csv_res.status_code == 200 and "Student ID" in csv_res.text

    xlsx_res = client.get("/api/reports/export?report_type=monthly&fmt=xlsx", headers=admin_hdr)
    assert xlsx_res.status_code == 200 and xlsx_res.content.startswith(b"PK")

    pdf_res = client.get("/api/reports/export?report_type=yearly&fmt=pdf", headers=admin_hdr)
    assert pdf_res.status_code == 200 and pdf_res.content.startswith(b"%PDF")

    # Expenses by category & Room revenue & Pending report
    assert client.get("/api/reports/expenses-by-category", headers=admin_hdr).status_code == 200
    assert client.get("/api/reports/paid-vs-pending", headers=admin_hdr).status_code == 200
    assert client.get("/api/reports/room-revenue", headers=admin_hdr).status_code == 200
    assert client.get("/api/reports/pending-fees", headers=admin_hdr).status_code == 200

    # Reminder deduplication check
    r1 = client.post("/api/notifications/run-reminders", headers=admin_hdr)
    assert r1.status_code == 200
    r2 = client.post("/api/notifications/run-reminders", headers=admin_hdr)
    assert r2.status_code == 200
    assert r2.json()["overdue_notifications_created"] == 0
    assert r2.json()["warden_alerts_created"] == 0


def test_16_html_pages_and_rbac_redirects(client, admin_hdr, warden_a_hdr, student1_hdr):
    assert client.get("/login").status_code == 200
    for route in ("/fee-management", "/financial-reports", "/fee-structures", "/expenses", "/receipts"):
        res = client.get(route, headers=admin_hdr)
        assert res.status_code == 200, f"{route} failed"
    assert client.get("/warden", headers=warden_a_hdr).status_code == 200
    assert client.get("/student", headers=student1_hdr).status_code == 200
    # Unauthenticated redirect to login
    assert client.get("/fee-management", follow_redirects=False).status_code == 302
