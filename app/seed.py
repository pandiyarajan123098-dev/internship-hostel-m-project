"""Realistic idempotent seed data for HostelFlow: 1,050 students, 3 hostels, 3 wardens, 12-month history."""

from __future__ import annotations

import calendar
import random
from datetime import date, timedelta
from decimal import Decimal
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.auth import hash_password
from app.database import SessionLocal, init_db
from app.models import (
    AuditLog,
    BillingFrequency,
    BillingPeriod,
    Expense,
    ExpenseCategory,
    FeeStatus,
    FeeStructure,
    FeeType,
    Hostel,
    Notification,
    NotificationType,
    Payment,
    PaymentMode,
    PaymentReceipt,
    Room,
    Student,
    StudentFee,
    StudentFeeItem,
    TransactionStatus,
    User,
    UserRole,
)
from app.services.fee_service import compute_fee_status
from app.services.payment_service import _make_verification_code
from app.utils import format_date_display, format_inr, format_period_label, month_bounds, today_local

FIRST_NAMES = [
    "Aarav", "Ananya", "Arjun", "Bhavna", "Charan", "Deepika", "Dev", "Divya",
    "Eshan", "Gayathri", "Gokul", "Harini", "Harsha", "Ishaan", "Janani", "Karthik",
    "Kavya", "Keerthi", "Kiran", "Lakshmi", "Madhav", "Meena", "Mithun", "Nandini",
    "Nikhil", "Nithya", "Pranav", "Priya", "Rahul", "Rakshitha", "Rohan", "Sahana",
    "Sanjay", "Shreya", "Siddharth", "Sneha", "Surya", "Swathi", "Tanvi", "Varun",
    "Vidya", "Vignesh", "Vikram", "Vishnu", "Yamini", "Aishwarya", "Bala", "Dinesh",
    "Fathima", "Gautham", "Hema", "Jayesh", "Lokesh", "Manoj", "Naveen", "Pooja",
]
LAST_NAMES = [
    "Nair", "Menon", "Reddy", "Sharma", "Patel", "Kumar", "Iyer", "Krishnan",
    "Subramanian", "Rao", "Verma", "Gupta", "Raj", "Suresh", "Venkatesh", "Murugan",
    "Natarajan", "Sundaram", "Bhat", "Joshi", "Rajan", "Pillai", "Kulkarni", "Desai",
    "Chandran", "Balakrishnan", "Prasad", "Govind", "Selvam", "Pandian",
]
DEPARTMENTS = ["CSE", "ECE", "EEE", "MECH", "CIVIL", "IT", "AI & DS"]
YEARS = ["1st Year", "2nd Year", "3rd Year", "4th Year"]


def seed_database(db: Session | None = None, force: bool = False) -> dict:
    own = db is None
    if own:
        init_db()
        db = SessionLocal()

    try:
        existing_students = db.execute(select(func.count(Student.id))).scalar_one()
        if existing_students > 0 and not force:
            return {"status": "already_seeded", "students": existing_students}

        rng = random.Random(20261228)
        today = today_local()

        # 1. Hostels
        hostels = [
            Hostel(code="BLK-A", name="Kaveri Hall (Block A)", block_label="Block A", capacity=400, address="North Campus Wing"),
            Hostel(code="BLK-B", name="Vaigai Hall (Block B)", block_label="Block B", capacity=400, address="East Campus Wing"),
            Hostel(code="BLK-C", name="Tamirabarani Hall (Block C)", block_label="Block C", capacity=350, address="South Campus Wing"),
        ]
        db.add_all(hostels)
        db.flush()

        # 2. Rooms (60 per hostel = 180 rooms; total capacity 1,140 beds)
        rooms: list[Room] = []
        room_rent_map = {
            "Single": Decimal("5500.00"),
            "Shared": Decimal("3800.00"),
            "Dormitory": Decimal("2600.00"),
        }
        for h in hostels:
            for idx in range(1, 61):
                floor = (idx - 1) // 15 + 1
                num = f"{floor}{idx % 15 or 15:02d}"
                if idx <= 12:
                    rtype, cap = "Single", 2
                elif idx <= 44:
                    rtype, cap = "Shared", 6
                else:
                    rtype, cap = "Dormitory", 12
                rooms.append(
                    Room(
                        hostel_id=h.id,
                        room_number=f"{h.code[-1]}-{num}",
                        floor=floor,
                        room_type=rtype,
                        capacity=cap,
                        monthly_rent=room_rent_map[rtype],
                    )
                )
        db.add_all(rooms)
        db.flush()

        rooms_by_hostel: dict[int, list[Room]] = {h.id: [] for h in hostels}
        for r in rooms:
            rooms_by_hostel[r.hostel_id].append(r)

        # 3. Users (Admin + 3 Wardens)
        admin_pw = hash_password("Admin@123")
        warden_pw = hash_password("Warden@123")
        student_pw = hash_password("Student@123")

        admin = User(
            email="admin@hostelflow.edu",
            full_name="Karthik Ramanathan",
            password_hash=admin_pw,
            role=UserRole.ADMIN,
            phone="+91 98400 10001",
        )
        wardens = [
            User(
                email="warden.blocka@hostelflow.edu",
                full_name="Suresh Narayanan",
                password_hash=warden_pw,
                role=UserRole.WARDEN,
                phone="+91 98400 20001",
                assigned_hostel_id=hostels[0].id,
            ),
            User(
                email="warden.blockb@hostelflow.edu",
                full_name="Meenakshi Sundaram",
                password_hash=warden_pw,
                role=UserRole.WARDEN,
                phone="+91 98400 20002",
                assigned_hostel_id=hostels[1].id,
            ),
            User(
                email="warden.blockc@hostelflow.edu",
                full_name="Prakash Venkatesh",
                password_hash=warden_pw,
                role=UserRole.WARDEN,
                phone="+91 98400 20003",
                assigned_hostel_id=hostels[2].id,
            ),
        ]
        db.add(admin)
        db.add_all(wardens)
        db.flush()

        # 4. Create 1,050 Students distributed across 3 hostels
        total_students = 1050
        students: list[Student] = []
        # Pre-create bed slots so room occupancy stays realistic
        bed_slots: dict[int, list[int]] = {}
        for h in hostels:
            slots = []
            for rm in rooms_by_hostel[h.id]:
                # ~92% room fill
                fill = max(1, int(rm.capacity * 0.92)) if rm.capacity > 2 else rm.capacity
                slots.extend([rm.id] * fill)
            rng.shuffle(slots)
            bed_slots[h.id] = slots

        for i in range(1, total_students + 1):
            h = hostels[(i - 1) % 3]
            code = f"STU-{1000 + i}"
            fname = rng.choice(FIRST_NAMES)
            lname = rng.choice(LAST_NAMES)
            full_name = f"{fname} {lname}"
            email = (
                "student@hostelflow.edu"
                if i == 1
                else f"stu{1000 + i}@hostelflow.edu"
            )
            dept = DEPARTMENTS[(i - 1) % len(DEPARTMENTS)]
            yr = YEARS[(i - 1) % len(YEARS)]
            room_id = bed_slots[h.id].pop() if bed_slots[h.id] else rooms_by_hostel[h.id][0].id

            u_id = None
            if i <= 10:
                su = User(
                    email=email,
                    full_name=full_name,
                    password_hash=student_pw,
                    role=UserRole.STUDENT,
                    phone=f"+91 97{i:08d}"[:14],
                    assigned_hostel_id=h.id,
                )
                db.add(su)
                db.flush()
                u_id = su.id

            students.append(
                Student(
                    student_code=code,
                    user_id=u_id,
                    full_name=full_name,
                    email=email,
                    phone=f"+91 98{rng.randint(10000000, 99999999)}",
                    department=dept,
                    academic_year=yr,
                    hostel_id=h.id,
                    room_id=room_id,
                    admission_date=date(2025, 7, rng.randint(1, 28)),
                    is_active=True,
                )
            )
        db.add_all(students)
        db.flush()

        # Map room_id -> room
        room_map = {r.id: r for r in rooms}

        # 5. Fee Types & Fee Structures
        ft_rent = FeeType(code="HOSTEL_RENT", name="Hostel Room Rent", description="Monthly accommodation charge", is_recurring=True)
        ft_mess = FeeType(code="MESS_FEE", name="Mess & Dining Fee", description="Monthly vegetarian/non-veg mess", is_recurring=True)
        ft_maint = FeeType(code="MAINTENANCE", name="Maintenance Fee", description="Electricity, water & upkeep", is_recurring=True)
        ft_sec = FeeType(code="SECURITY_DEP", name="Security Deposit", description="Refundable one-time deposit", is_recurring=False)
        ft_other = FeeType(code="LAUNDRY_WIFI", name="Wi-Fi & Laundry", description="Campus fiber & laundry access", is_recurring=True)
        db.add_all([ft_rent, ft_mess, ft_maint, ft_sec, ft_other])
        db.flush()

        eff_start = date(2025, 1, 1)
        structures = [
            FeeStructure(name="Single Room Rent", fee_type_id=ft_rent.id, amount=Decimal("5500.00"), billing_frequency=BillingFrequency.MONTHLY, room_type="Single", due_day_of_month=10, effective_from=eff_start, created_by_id=admin.id),
            FeeStructure(name="Shared Room Rent", fee_type_id=ft_rent.id, amount=Decimal("3800.00"), billing_frequency=BillingFrequency.MONTHLY, room_type="Shared", due_day_of_month=10, effective_from=eff_start, created_by_id=admin.id),
            FeeStructure(name="Dormitory Rent", fee_type_id=ft_rent.id, amount=Decimal("2600.00"), billing_frequency=BillingFrequency.MONTHLY, room_type="Dormitory", due_day_of_month=10, effective_from=eff_start, created_by_id=admin.id),
            FeeStructure(name="Standard Mess Fee", fee_type_id=ft_mess.id, amount=Decimal("3200.00"), billing_frequency=BillingFrequency.MONTHLY, due_day_of_month=10, effective_from=eff_start, created_by_id=admin.id),
            FeeStructure(name="Facility Maintenance", fee_type_id=ft_maint.id, amount=Decimal("500.00"), billing_frequency=BillingFrequency.MONTHLY, due_day_of_month=10, effective_from=eff_start, created_by_id=admin.id),
            FeeStructure(name="Wi-Fi & Laundry", fee_type_id=ft_other.id, amount=Decimal("300.00"), billing_frequency=BillingFrequency.MONTHLY, due_day_of_month=10, effective_from=eff_start, created_by_id=admin.id),
        ]
        db.add_all(structures)
        db.flush()

        # 6. Billing Periods across current year (1..current_month) and last 3 months of prior year
        cur_year = today.year
        cur_month = today.month
        periods_to_create: list[tuple[int, int]] = [
            (cur_year - 1, 10), (cur_year - 1, 11), (cur_year - 1, 12)
        ]
        for m in range(1, cur_month + 1):
            periods_to_create.append((cur_year, m))

        bp_map: dict[tuple[int, int], BillingPeriod] = {}
        for y, m in periods_to_create:
            sd, ed = month_bounds(y, m)
            due_d = date(y, m, 10)
            bp = BillingPeriod(
                year=y,
                month=m,
                code=f"{y:04d}-{m:02d}",
                label=format_period_label(y, m),
                start_date=sd,
                end_date=ed,
                due_date=due_d,
                is_closed=(y < cur_year or m < cur_month - 1),
            )
            db.add(bp)
            bp_map[(y, m)] = bp
        db.flush()

        # Helper to compute standard fee lines for a student
        mess_amt = Decimal("3200.00")
        maint_amt = Decimal("500.00")
        wifi_amt = Decimal("300.00")

        receipt_seq = 1
        payment_modes = [PaymentMode.UPI, PaymentMode.UPI, PaymentMode.BANK_TRANSFER, PaymentMode.CARD, PaymentMode.CASH]

        # Seed fees for ALL 1,050 students for the latest period (cur_year, cur_month),
        # and the prior 2 months + sampled cohort (140 students) for earlier months so 12-month charts
        # are rich, realistic, and fast to seed!
        full_periods = {(cur_year, cur_month)}
        medium_periods = set()
        for back in (1, 2):
            pm = cur_month - back
            py = cur_year
            if pm <= 0:
                pm += 12
                py -= 1
            if (py, pm) in bp_map:
                medium_periods.add((py, pm))

        notifs_to_add: list[Notification] = []
        recent_receipts_sample = 0

        for (y, m), bp in sorted(bp_map.items()):
            is_current = (y, m) in full_periods
            is_medium = (y, m) in medium_periods

            if is_current:
                cohort = students
            elif is_medium:
                cohort = students[:400]
            else:
                cohort = students[:180]

            sd, ed = month_bounds(y, m)
            max_pay_day = min(ed.day, today.day) if (y == cur_year and m == cur_month) else ed.day

            for idx, st in enumerate(cohort):
                rm = room_map.get(st.room_id)
                rent_amt = room_rent_map.get(rm.room_type if rm else "Shared", Decimal("3800.00"))
                total_amt = rent_amt + mess_amt + maint_amt + wifi_amt

                # Determine payment scenario
                roll = rng.random()
                if is_current:
                    # Make demo student STU-1001 partially paid so student portal showcases breakdown + receipt + due!
                    if idx == 0:
                        scenario = "partial"
                    elif idx == 1:
                        scenario = "paid"
                    elif idx == 2:
                        scenario = "unpaid_overdue"
                    elif roll < 0.71:
                        scenario = "paid"
                    elif roll < 0.84:
                        scenario = "partial"
                    else:
                        scenario = "unpaid_overdue"
                elif is_medium:
                    if roll < 0.86:
                        scenario = "paid"
                    elif roll < 0.94:
                        scenario = "partial"
                    else:
                        scenario = "unpaid_overdue"
                else:
                    scenario = "paid" if roll < 0.95 else "partial"

                due_d = bp.due_date
                if scenario == "paid":
                    paid_amt = total_amt
                elif scenario == "partial":
                    # Realistic partial payment (e.g. half or ₹4,000)
                    paid_amt = (total_amt / Decimal("2")).quantize(Decimal("1.00"))
                else:
                    paid_amt = Decimal("0.00")

                bal_amt, fee_status = compute_fee_status(total_amt, Decimal("0.00"), paid_amt, due_d, today)

                # Flag overdue unpaid students for Warden restriction display
                if is_current and fee_status == FeeStatus.OVERDUE and paid_amt == 0 and idx % 3 == 0:
                    st.action_restricted = True
                    st.restriction_reason = f"Overdue hostel fee balance for {bp.label} ({format_inr(bal_amt, 0)} pending)"

                sf = StudentFee(
                    student_id=st.id,
                    billing_period_id=bp.id,
                    total_amount=total_amt,
                    adjustment_amount=Decimal("0.00"),
                    paid_amount=paid_amt,
                    balance_amount=bal_amt,
                    due_date=due_d,
                    status=fee_status,
                    generated_by_id=admin.id,
                )
                db.add(sf)
                db.flush()

                db.add_all([
                    StudentFeeItem(student_fee_id=sf.id, fee_type_id=ft_rent.id, label=f"Hostel Room Rent ({rm.room_type if rm else 'Shared'})", amount=rent_amt),
                    StudentFeeItem(student_fee_id=sf.id, fee_type_id=ft_mess.id, label="Mess & Dining Fee", amount=mess_amt),
                    StudentFeeItem(student_fee_id=sf.id, fee_type_id=ft_maint.id, label="Maintenance Fee", amount=maint_amt),
                    StudentFeeItem(student_fee_id=sf.id, fee_type_id=ft_other.id, label="Wi-Fi & Laundry", amount=wifi_amt),
                ])

                if paid_amt > 0:
                    # Spread payments smoothly across the month (including recent 7 days for weekly chart)
                    if is_current and rng.random() < 0.35 and max_pay_day >= 7:
                        pay_day = rng.randint(max(1, max_pay_day - 6), max_pay_day)
                    else:
                        pay_day = rng.randint(1, max(1, max_pay_day))
                    pay_date = date(y, m, pay_day)
                    mode = rng.choice(payment_modes)
                    tx_ref = None if mode == PaymentMode.CASH else f"HF{y}{m:02d}{receipt_seq:06d}"

                    pm = Payment(
                        student_fee_id=sf.id,
                        student_id=st.id,
                        billing_period_id=bp.id,
                        amount=paid_amt,
                        previously_paid_snapshot=Decimal("0.00"),
                        remaining_balance_snapshot=bal_amt,
                        payment_date=pay_date,
                        payment_mode=mode,
                        transaction_ref=tx_ref,
                        idempotency_key=f"seed-{y}{m:02d}-{st.id}-{receipt_seq}",
                        notes="Seeded hostel fee payment",
                        status=TransactionStatus.ACTIVE,
                        recorded_by_id=admin.id,
                    )
                    db.add(pm)
                    db.flush()

                    rno = f"REC-{y}-{receipt_seq:05d}"
                    receipt_seq += 1
                    rcpt = PaymentReceipt(
                        receipt_number=rno,
                        payment_id=pm.id,
                        student_id=st.id,
                        billing_period_label=bp.label,
                        fee_amount_snapshot=total_amt,
                        previously_paid_snapshot=Decimal("0.00"),
                        current_payment_snapshot=paid_amt,
                        remaining_balance_snapshot=bal_amt,
                        verification_code=_make_verification_code(rno, st.student_code, paid_amt),
                    )
                    db.add(rcpt)
                    recent_receipts_sample += 1

                    # Notifications for linked demo student accounts
                    if is_current and st.user_id is not None:
                        notifs_to_add.append(
                            Notification(
                                user_id=st.user_id,
                                student_id=st.id,
                                hostel_id=st.hostel_id,
                                notification_type=NotificationType.PAYMENT_RECEIVED,
                                title=f"Payment Received — {format_inr(paid_amt, 0)}",
                                message=f"We received your payment of {format_inr(paid_amt, 2)} for {bp.label}. Receipt {rno} is ready.",
                                amount_due=bal_amt,
                                due_date=due_d,
                                dedup_key=f"seed_pay:{rno}",
                                is_read=(idx != 0),
                            )
                        )
                if is_current and st.user_id is not None and bal_amt > 0:
                    notifs_to_add.append(
                        Notification(
                            user_id=st.user_id,
                            student_id=st.id,
                            hostel_id=st.hostel_id,
                            notification_type=NotificationType.DUE_REMINDER if fee_status != FeeStatus.OVERDUE else NotificationType.OVERDUE,
                            title=f"{'Payment Overdue' if fee_status == FeeStatus.OVERDUE else 'Pending Fee Reminder'} — {bp.label}",
                            message=(
                                f"Your hostel fee payment of {format_inr(bal_amt, 0)} is pending. "
                                f"Please complete your payment before {format_date_display(due_d)}."
                            ),
                            amount_due=bal_amt,
                            due_date=due_d,
                            dedup_key=f"seed_due:{sf.id}",
                            is_read=False,
                        )
                    )

        # 7. Seed realistic monthly expenses across all billing periods
        expense_templates = [
            (ExpenseCategory.FOOD_CATERING.value, "Mess groceries & fresh produce supply", Decimal("310000.00"), "Annapoorna Provisions"),
            (ExpenseCategory.STAFF_WAGES.value, "Hostel staff, cooks & security salaries", Decimal("245000.00"), "Hostel Payroll"),
            (ExpenseCategory.UTILITIES.value, "TNEB Electricity & municipal water bill", Decimal("148000.00"), "TANGEDCO / Metro Water"),
            (ExpenseCategory.MAINTENANCE.value, "Plumbing, electrical & RO plant upkeep", Decimal("62000.00"), "Campus Facilities Pvt Ltd"),
            (ExpenseCategory.HOUSEKEEPING.value, "Sanitation supplies & waste disposal", Decimal("34000.00"), "CleanCare Services"),
            (ExpenseCategory.INTERNET.value, "Fiber leased line & Wi-Fi maintenance", Decimal("28500.00"), "ACT Enterprise"),
            (ExpenseCategory.SECURITY.value, "CCTV maintenance & night patrol gear", Decimal("19500.00"), "ShieldSec India"),
        ]
        exp_counter = 1
        for (y, m) in sorted(bp_map.keys()):
            sd, ed = month_bounds(y, m)
            max_day = min(ed.day, today.day) if (y == cur_year and m == cur_month) else ed.day
            scale = Decimal("1.0") if (y == cur_year and m == cur_month) else (Decimal("0.48") if (y, m) in medium_periods else Decimal("0.28"))

            for cat, desc_text, base_amt, vendor in expense_templates:
                jitter = Decimal(str(rng.uniform(0.88, 1.12)))
                amt = (base_amt * scale * jitter).quantize(Decimal("1.00"))
                exp_day = rng.randint(1, max(1, max_day))
                h = hostels[exp_counter % 3]
                db.add(
                    Expense(
                        category=cat,
                        description=f"{desc_text} ({calendar.month_abbr[m]} {y})",
                        amount=amt,
                        expense_date=date(y, m, exp_day),
                        payment_mode=PaymentMode.BANK_TRANSFER if exp_counter % 3 != 0 else PaymentMode.UPI,
                        reference_number=f"EXP-{y}{m:02d}-{exp_counter:04d}",
                        vendor_name=vendor,
                        hostel_id=h.id,
                        status=TransactionStatus.ACTIVE,
                        recorded_by_id=admin.id,
                    )
                )
                exp_counter += 1

        # Add recent daily expenses for crisp Weekly chart
        for d_back in range(0, 7):
            edate = today - timedelta(days=d_back)
            db.add(
                Expense(
                    category=ExpenseCategory.MAINTENANCE.value if d_back % 2 == 0 else ExpenseCategory.FOOD_CATERING.value,
                    description="Daily mess produce & urgent maintenance" if d_back % 2 else "Daily plumbing & electrical repair",
                    amount=Decimal(str(rng.randint(8500, 24000))),
                    expense_date=edate,
                    payment_mode=PaymentMode.UPI,
                    reference_number=f"EXP-WK-{edate.strftime('%m%d')}-{d_back}",
                    vendor_name="Local Campus Vendor",
                    hostel_id=hostels[d_back % 3].id,
                    status=TransactionStatus.ACTIVE,
                    recorded_by_id=admin.id,
                )
            )

        # Warden summary alerts
        for w in wardens:
            notifs_to_add.append(
                Notification(
                    user_id=w.id,
                    student_id=None,
                    hostel_id=w.assigned_hostel_id,
                    notification_type=NotificationType.OVERDUE,
                    title="Monthly Fee Follow-Up Alert",
                    message="Multiple students in your assigned hostel have pending or overdue fee balances for this billing cycle.",
                    due_date=bp_map[(cur_year, cur_month)].due_date,
                    dedup_key=f"seed_warden_alert:{w.id}",
                    is_read=False,
                )
            )
        db.add_all(notifs_to_add)

        db.add(
            AuditLog(
                actor_user_id=admin.id,
                actor_name=admin.full_name,
                actor_role=admin.role.value,
                action="SYSTEM_SEED",
                entity_type="System",
                entity_id="init",
                summary=f"Initialized HostelFlow with {total_students} students, 3 hostels, and 12-month financial history.",
            )
        )

        db.commit()
        return {
            "status": "seeded",
            "students": total_students,
            "hostels": len(hostels),
            "rooms": len(rooms),
            "receipts": receipt_seq - 1,
        }
    finally:
        if own:
            db.close()


if __name__ == "__main__":
    result = seed_database()
    print("Seed result:", result)
