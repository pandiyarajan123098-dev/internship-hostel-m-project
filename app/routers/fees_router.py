"""Admin Fee Management APIs: KPIs, 1,000+ ledger, fee types, structures, bulk generation, adjustments."""

from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import desc, select
from sqlalchemy.orm import Session, joinedload

from app.auth import log_audit, require_admin, require_admin_or_warden
from app.database import get_db
from app.models import (
    BillingPeriod,
    FeeStatus,
    FeeStructure,
    FeeType,
    Hostel,
    Student,
    StudentFee,
    User,
    UserRole,
)
from app.schemas import (
    FeeAdjustmentRequest,
    FeeStructureCreate,
    FeeStructureUpdate,
    FeeTypeCreate,
    FeeTypeUpdate,
    GenerateFeesRequest,
    StudentRestrictionRequest,
)
from app.services.fee_service import (
    compute_fee_status,
    generate_student_fees,
    get_fee_dashboard_summary,
    get_student_financial_ledger,
    list_student_fees_paginated,
)
from app.utils import format_inr, to_decimal

router = APIRouter(prefix="/api/fees", tags=["Fee Management"])


@router.get("/meta")
def get_filter_meta(user: User = Depends(require_admin_or_warden), db: Session = Depends(get_db)):
    """Filter dropdown options (hostels scoped for Warden)."""
    hq = select(Hostel).order_by(Hostel.name)
    if user.role == UserRole.WARDEN:
        hq = hq.where(Hostel.id == user.assigned_hostel_id)
    hostels = db.execute(hq).scalars().all()

    periods = db.execute(
        select(BillingPeriod).order_by(desc(BillingPeriod.year), desc(BillingPeriod.month))
    ).scalars().all()

    dept_q = select(Student.department).distinct().order_by(Student.department)
    year_q = select(Student.academic_year).distinct().order_by(Student.academic_year)
    if user.role == UserRole.WARDEN:
        dept_q = dept_q.where(Student.hostel_id == user.assigned_hostel_id)
        year_q = year_q.where(Student.hostel_id == user.assigned_hostel_id)

    return {
        "hostels": [{"id": h.id, "code": h.code, "name": h.name, "block_label": h.block_label} for h in hostels],
        "billing_periods": [
            {
                "id": p.id,
                "code": p.code,
                "label": p.label,
                "year": p.year,
                "month": p.month,
                "start_date": p.start_date.isoformat(),
                "end_date": p.end_date.isoformat(),
                "due_date": p.due_date.isoformat(),
            }
            for p in periods
        ],
        "departments": [d for d in db.execute(dept_q).scalars().all()],
        "academic_years": [y for y in db.execute(year_q).scalars().all()],
        "room_types": ["Single", "Shared", "Dormitory"],
    }


@router.get("/dashboard")
def fee_dashboard(
    billing_period_id: int | None = Query(default=None),
    hostel_id: int | None = Query(default=None),
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return get_fee_dashboard_summary(db, billing_period_id=billing_period_id, hostel_id=hostel_id)


@router.get("/ledger")
def student_fee_ledger(
    billing_period_id: int | None = Query(default=None),
    search: str | None = Query(default=None),
    hostel_id: int | None = Query(default=None),
    department: str | None = Query(default=None),
    academic_year: str | None = Query(default=None),
    room_type: str | None = Query(default=None),
    status_filter: str | None = Query(default=None, alias="status"),
    sort_by: str = Query(default="pending_desc"),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=15, ge=1, le=100),
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return list_student_fees_paginated(
        db,
        billing_period_id=billing_period_id,
        search=search,
        hostel_id=hostel_id,
        department=department,
        academic_year=academic_year,
        room_type=room_type,
        status_filter=status_filter,
        sort_by=sort_by,
        page=page,
        page_size=page_size,
    )


@router.get("/students/{student_id}/ledger")
def student_detail_ledger(
    student_id: int,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    data = get_student_financial_ledger(db, student_id)
    if not data:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Student not found.")
    return data


@router.post("/students/{student_id}/restriction")
def update_student_restriction(
    student_id: int,
    payload: StudentRestrictionRequest,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    student = db.get(Student, student_id)
    if not student:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Student not found.")
    student.action_restricted = payload.action_restricted
    student.restriction_reason = payload.restriction_reason if payload.action_restricted else None
    log_audit(
        db,
        admin,
        action="UPDATE_RESTRICTION",
        entity_type="Student",
        entity_id=student.id,
        summary=(
            f"{'Applied' if payload.action_restricted else 'Cleared'} fee restriction for {student.student_code}"
        ),
    )
    db.commit()
    return {
        "student_id": student.id,
        "action_restricted": student.action_restricted,
        "restriction_reason": student.restriction_reason,
    }


@router.get("/students/search")
def search_students(
    q: str = Query(default="", min_length=0),
    limit: int = Query(default=20, ge=1, le=50),
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    stmt = (
        select(Student)
        .options(joinedload(Student.hostel), joinedload(Student.room))
        .where(Student.is_active == True)
        .order_by(Student.full_name)
        .limit(limit)
    )
    if q.strip():
        term = f"%{q.strip()}%"
        stmt = stmt.where(
            Student.full_name.ilike(term) | Student.student_code.ilike(term) | Student.email.ilike(term)
        )
    students = db.execute(stmt).scalars().all()
    return [
        {
            "id": s.id,
            "student_code": s.student_code,
            "full_name": s.full_name,
            "department": s.department,
            "academic_year": s.academic_year,
            "hostel_name": s.hostel.name if s.hostel else "-",
            "room_number": s.room.room_number if s.room else "-",
        }
        for s in students
    ]


# --- Fee Types ---
@router.get("/types")
def list_fee_types(admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    rows = db.execute(select(FeeType).order_by(FeeType.name)).scalars().all()
    return [
        {
            "id": ft.id,
            "code": ft.code,
            "name": ft.name,
            "description": ft.description,
            "is_recurring": ft.is_recurring,
            "is_active": ft.is_active,
        }
        for ft in rows
    ]


@router.post("/types", status_code=status.HTTP_201_CREATED)
def create_fee_type(payload: FeeTypeCreate, admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    code = payload.code.strip().upper().replace(" ", "_")
    if db.execute(select(FeeType.id).where(FeeType.code == code)).scalar_one_or_none():
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=f"Fee type code '{code}' already exists.")
    ft = FeeType(
        code=code,
        name=payload.name.strip(),
        description=payload.description,
        is_recurring=payload.is_recurring,
    )
    db.add(ft)
    db.flush()
    log_audit(db, admin, "CREATE_FEE_TYPE", "FeeType", ft.id, f"Created fee type {ft.name} ({ft.code})")
    db.commit()
    return {"id": ft.id, "code": ft.code, "name": ft.name, "description": ft.description, "is_recurring": ft.is_recurring, "is_active": ft.is_active}


@router.patch("/types/{type_id}")
def update_fee_type(type_id: int, payload: FeeTypeUpdate, admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    ft = db.get(FeeType, type_id)
    if not ft:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Fee type not found.")
    if payload.name is not None:
        ft.name = payload.name.strip()
    if payload.description is not None:
        ft.description = payload.description
    if payload.is_recurring is not None:
        ft.is_recurring = payload.is_recurring
    if payload.is_active is not None:
        ft.is_active = payload.is_active
    log_audit(db, admin, "UPDATE_FEE_TYPE", "FeeType", ft.id, f"Updated fee type {ft.name}")
    db.commit()
    return {"id": ft.id, "code": ft.code, "name": ft.name, "is_active": ft.is_active}


# --- Fee Structures ---
@router.get("/structures")
def list_fee_structures(admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    rows = (
        db.execute(
            select(FeeStructure)
            .options(joinedload(FeeStructure.fee_type), joinedload(FeeStructure.hostel))
            .order_by(desc(FeeStructure.is_active), FeeStructure.fee_type_id, FeeStructure.name)
        )
        .scalars()
        .all()
    )
    return [
        {
            "id": fs.id,
            "name": fs.name,
            "fee_type_id": fs.fee_type_id,
            "fee_type_name": fs.fee_type.name,
            "amount": float(fs.amount),
            "billing_frequency": fs.billing_frequency.value,
            "hostel_id": fs.hostel_id,
            "hostel_name": fs.hostel.name if fs.hostel else "All Hostels",
            "room_type": fs.room_type or "All Room Types",
            "academic_year": fs.academic_year or "All Years",
            "due_day_of_month": fs.due_day_of_month,
            "effective_from": fs.effective_from.isoformat(),
            "effective_to": fs.effective_to.isoformat() if fs.effective_to else None,
            "is_active": fs.is_active,
            "version": fs.version,
        }
        for fs in rows
    ]


@router.post("/structures", status_code=status.HTTP_201_CREATED)
def create_fee_structure(
    payload: FeeStructureCreate,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    if not db.get(FeeType, payload.fee_type_id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Fee type not found.")
    fs = FeeStructure(
        name=payload.name.strip(),
        fee_type_id=payload.fee_type_id,
        amount=to_decimal(payload.amount),
        billing_frequency=payload.billing_frequency,
        hostel_id=payload.hostel_id,
        room_type=payload.room_type or None,
        academic_year=payload.academic_year or None,
        due_day_of_month=payload.due_day_of_month,
        effective_from=payload.effective_from,
        effective_to=payload.effective_to,
        created_by_id=admin.id,
    )
    db.add(fs)
    db.flush()
    log_audit(
        db, admin, "CREATE_FEE_STRUCTURE", "FeeStructure", fs.id,
        f"Created fee structure '{fs.name}' at {format_inr(fs.amount)} (effective {fs.effective_from})"
    )
    db.commit()
    return {"id": fs.id, "name": fs.name, "amount": float(fs.amount), "version": fs.version}


@router.patch("/structures/{structure_id}")
def update_fee_structure(
    structure_id: int,
    payload: FeeStructureUpdate,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    """Edit future fee structure only — previously generated StudentFeeItem snapshots remain untouched."""
    fs = db.get(FeeStructure, structure_id)
    if not fs:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Fee structure not found.")

    changes = {}
    if payload.name is not None:
        fs.name = payload.name.strip()
        changes["name"] = fs.name
    if payload.amount is not None:
        changes["old_amount"] = str(fs.amount)
        fs.amount = to_decimal(payload.amount)
        changes["new_amount"] = str(fs.amount)
    if payload.billing_frequency is not None:
        fs.billing_frequency = payload.billing_frequency
    if payload.hostel_id is not None:
        fs.hostel_id = payload.hostel_id or None
    if payload.room_type is not None:
        fs.room_type = payload.room_type or None
    if payload.academic_year is not None:
        fs.academic_year = payload.academic_year or None
    if payload.due_day_of_month is not None:
        fs.due_day_of_month = payload.due_day_of_month
    if payload.effective_from is not None:
        fs.effective_from = payload.effective_from
    if payload.effective_to is not None:
        fs.effective_to = payload.effective_to
    if payload.is_active is not None:
        fs.is_active = payload.is_active

    fs.version += 1
    log_audit(
        db, admin, "UPDATE_FEE_STRUCTURE", "FeeStructure", fs.id,
        f"Updated fee structure '{fs.name}' v{fs.version} (existing student charges unchanged)",
        details=changes,
    )
    db.commit()
    return {
        "id": fs.id,
        "name": fs.name,
        "amount": float(fs.amount),
        "version": fs.version,
        "is_active": fs.is_active,
        "note": "Previously generated fee records were not modified.",
    }


@router.post("/generate")
def generate_fees(
    payload: GenerateFeesRequest,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    try:
        return generate_student_fees(db, payload, admin)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc


@router.post("/{student_fee_id}/adjust")
def apply_fee_adjustment(
    student_fee_id: int,
    payload: FeeAdjustmentRequest,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    fee = db.get(StudentFee, student_fee_id)
    if not fee or fee.status == FeeStatus.CANCELLED:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Student fee not found.")
    adj = to_decimal(payload.amount)
    max_adj = fee.total_amount - fee.paid_amount - fee.adjustment_amount
    if adj > max_adj:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Adjustment exceeds remaining adjustable balance ({format_inr(max_adj)}).",
        )
    fee.adjustment_amount = fee.adjustment_amount + adj
    bal, st = compute_fee_status(fee.total_amount, fee.adjustment_amount, fee.paid_amount, fee.due_date)
    fee.balance_amount = bal
    fee.status = st
    log_audit(
        db, admin, "FEE_ADJUSTMENT", "StudentFee", fee.id,
        f"Approved adjustment of {format_inr(adj)}: {payload.reason}",
    )
    db.commit()
    return {
        "student_fee_id": fee.id,
        "adjustment_amount": float(fee.adjustment_amount),
        "balance_amount": float(fee.balance_amount),
        "status": fee.status.value,
    }
