"""SQLAlchemy ORM models for HostelFlow Fee Management & Financial Reports."""

from __future__ import annotations

from datetime import date, datetime
from decimal import Decimal
import enum

from sqlalchemy import (
    Boolean,
    Date,
    DateTime,
    Enum as SAEnum,
    ForeignKey,
    Index,
    Integer,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base, MoneyPaise
from app.utils import utcnow


class UserRole(str, enum.Enum):
    ADMIN = "ADMIN"
    WARDEN = "WARDEN"
    STUDENT = "STUDENT"


class BillingFrequency(str, enum.Enum):
    MONTHLY = "MONTHLY"
    QUARTERLY = "QUARTERLY"
    SEMESTER = "SEMESTER"
    YEARLY = "YEARLY"
    ONE_TIME = "ONE_TIME"


class PaymentMode(str, enum.Enum):
    CASH = "CASH"
    UPI = "UPI"
    BANK_TRANSFER = "BANK_TRANSFER"
    CARD = "CARD"
    OTHER = "OTHER"


class FeeStatus(str, enum.Enum):
    PAID = "PAID"
    PARTIALLY_PAID = "PARTIALLY_PAID"
    PENDING = "PENDING"
    OVERDUE = "OVERDUE"
    CANCELLED = "CANCELLED"


class TransactionStatus(str, enum.Enum):
    ACTIVE = "ACTIVE"
    REVERSED = "REVERSED"


class NotificationType(str, enum.Enum):
    FEE_GENERATED = "FEE_GENERATED"
    DUE_SOON = "DUE_SOON"
    DUE_REMINDER = "DUE_REMINDER"
    OVERDUE = "OVERDUE"
    PAYMENT_RECEIVED = "PAYMENT_RECEIVED"
    BALANCE_UPDATED = "BALANCE_UPDATED"
    RECEIPT_READY = "RECEIPT_READY"
    PAYMENT_REVERSED = "PAYMENT_REVERSED"


class ExpenseCategory(str, enum.Enum):
    UTILITIES = "Utilities"
    MAINTENANCE = "Maintenance"
    FOOD_CATERING = "Food & Catering"
    STAFF_WAGES = "Staff Wages"
    SECURITY = "Security"
    HOUSEKEEPING = "Housekeeping"
    INTERNET = "Internet & IT"
    OTHER = "Other"


class Hostel(Base):
    __tablename__ = "hostels"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    code: Mapped[str] = mapped_column(String(20), unique=True, nullable=False)
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    block_label: Mapped[str] = mapped_column(String(60), nullable=False)
    capacity: Mapped[int] = mapped_column(Integer, default=400, nullable=False)
    address: Mapped[str | None] = mapped_column(String(255), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow, nullable=False)

    rooms: Mapped[list[Room]] = relationship(back_populates="hostel")
    students: Mapped[list[Student]] = relationship(back_populates="hostel")
    wardens: Mapped[list[User]] = relationship(back_populates="assigned_hostel")


class Room(Base):
    __tablename__ = "rooms"
    __table_args__ = (UniqueConstraint("hostel_id", "room_number", name="uq_hostel_room"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    hostel_id: Mapped[int] = mapped_column(ForeignKey("hostels.id"), nullable=False, index=True)
    room_number: Mapped[str] = mapped_column(String(20), nullable=False)
    floor: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    room_type: Mapped[str] = mapped_column(String(30), default="Shared", nullable=False)  # Single / Shared / Dormitory
    capacity: Mapped[int] = mapped_column(Integer, default=3, nullable=False)
    monthly_rent: Mapped[Decimal] = mapped_column(MoneyPaise, default=Decimal("0.00"), nullable=False)

    hostel: Mapped[Hostel] = relationship(back_populates="rooms")
    students: Mapped[list[Student]] = relationship(back_populates="room")


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    email: Mapped[str] = mapped_column(String(160), unique=True, nullable=False, index=True)
    full_name: Mapped[str] = mapped_column(String(120), nullable=False)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    role: Mapped[UserRole] = mapped_column(SAEnum(UserRole), nullable=False, index=True)
    phone: Mapped[str | None] = mapped_column(String(30), nullable=True)
    assigned_hostel_id: Mapped[int | None] = mapped_column(ForeignKey("hostels.id"), nullable=True, index=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow, nullable=False)

    assigned_hostel: Mapped[Hostel | None] = relationship(back_populates="wardens")
    student_profile: Mapped[Student | None] = relationship(back_populates="user", uselist=False)


class Student(Base):
    __tablename__ = "students"
    __table_args__ = (
        Index("ix_students_hostel_dept_year", "hostel_id", "department", "academic_year"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    student_code: Mapped[str] = mapped_column(String(32), unique=True, nullable=False, index=True)
    user_id: Mapped[int | None] = mapped_column(ForeignKey("users.id"), unique=True, nullable=True)
    full_name: Mapped[str] = mapped_column(String(120), nullable=False, index=True)
    email: Mapped[str] = mapped_column(String(160), nullable=False)
    phone: Mapped[str | None] = mapped_column(String(30), nullable=True)
    department: Mapped[str] = mapped_column(String(60), nullable=False, index=True)
    academic_year: Mapped[str] = mapped_column(String(20), nullable=False, index=True)  # e.g. "1st Year"
    hostel_id: Mapped[int] = mapped_column(ForeignKey("hostels.id"), nullable=False, index=True)
    room_id: Mapped[int | None] = mapped_column(ForeignKey("rooms.id"), nullable=True, index=True)
    admission_date: Mapped[date] = mapped_column(Date, default=date.today, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    action_restricted: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    restriction_reason: Mapped[str | None] = mapped_column(String(255), nullable=True)

    user: Mapped[User | None] = relationship(back_populates="student_profile")
    hostel: Mapped[Hostel] = relationship(back_populates="students")
    room: Mapped[Room | None] = relationship(back_populates="students")
    fees: Mapped[list[StudentFee]] = relationship(back_populates="student")


class FeeType(Base):
    __tablename__ = "fee_types"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    code: Mapped[str] = mapped_column(String(40), unique=True, nullable=False)
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    description: Mapped[str | None] = mapped_column(String(255), nullable=True)
    is_recurring: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow, nullable=False)

    structures: Mapped[list[FeeStructure]] = relationship(back_populates="fee_type")


class FeeStructure(Base):
    __tablename__ = "fee_structures"
    __table_args__ = (
        Index("ix_fee_struct_active_scope", "is_active", "hostel_id", "academic_year"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    fee_type_id: Mapped[int] = mapped_column(ForeignKey("fee_types.id"), nullable=False, index=True)
    amount: Mapped[Decimal] = mapped_column(MoneyPaise, nullable=False)
    billing_frequency: Mapped[BillingFrequency] = mapped_column(
        SAEnum(BillingFrequency), default=BillingFrequency.MONTHLY, nullable=False
    )
    hostel_id: Mapped[int | None] = mapped_column(ForeignKey("hostels.id"), nullable=True, index=True)
    room_type: Mapped[str | None] = mapped_column(String(30), nullable=True)
    academic_year: Mapped[str | None] = mapped_column(String(20), nullable=True)
    due_day_of_month: Mapped[int] = mapped_column(Integer, default=10, nullable=False)
    effective_from: Mapped[date] = mapped_column(Date, nullable=False)
    effective_to: Mapped[date | None] = mapped_column(Date, nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    version: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    created_by_id: Mapped[int | None] = mapped_column(ForeignKey("users.id"), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow, onupdate=utcnow, nullable=False)

    fee_type: Mapped[FeeType] = relationship(back_populates="structures")
    hostel: Mapped[Hostel | None] = relationship()


class BillingPeriod(Base):
    __tablename__ = "billing_periods"
    __table_args__ = (UniqueConstraint("year", "month", name="uq_billing_year_month"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    year: Mapped[int] = mapped_column(Integer, nullable=False, index=True)
    month: Mapped[int] = mapped_column(Integer, nullable=False, index=True)
    code: Mapped[str] = mapped_column(String(20), unique=True, nullable=False)  # e.g. "2026-12"
    label: Mapped[str] = mapped_column(String(40), nullable=False)  # e.g. "December 2026"
    start_date: Mapped[date] = mapped_column(Date, nullable=False)
    end_date: Mapped[date] = mapped_column(Date, nullable=False)
    due_date: Mapped[date] = mapped_column(Date, nullable=False)
    is_closed: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow, nullable=False)


class StudentFee(Base):
    __tablename__ = "student_fees"
    __table_args__ = (
        UniqueConstraint("student_id", "billing_period_id", name="uq_student_billing_period"),
        Index("ix_student_fees_period_status", "billing_period_id", "status"),
        Index("ix_student_fees_period_due", "billing_period_id", "due_date"),
        Index("ix_student_fees_balance", "billing_period_id", "balance_amount"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    student_id: Mapped[int] = mapped_column(ForeignKey("students.id"), nullable=False, index=True)
    billing_period_id: Mapped[int] = mapped_column(ForeignKey("billing_periods.id"), nullable=False, index=True)
    total_amount: Mapped[Decimal] = mapped_column(MoneyPaise, nullable=False)
    adjustment_amount: Mapped[Decimal] = mapped_column(MoneyPaise, default=Decimal("0.00"), nullable=False)
    paid_amount: Mapped[Decimal] = mapped_column(MoneyPaise, default=Decimal("0.00"), nullable=False)
    balance_amount: Mapped[Decimal] = mapped_column(MoneyPaise, nullable=False)
    due_date: Mapped[date] = mapped_column(Date, nullable=False, index=True)
    status: Mapped[FeeStatus] = mapped_column(SAEnum(FeeStatus), nullable=False, index=True)
    notes: Mapped[str | None] = mapped_column(String(255), nullable=True)
    generated_by_id: Mapped[int | None] = mapped_column(ForeignKey("users.id"), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow, onupdate=utcnow, nullable=False)

    student: Mapped[Student] = relationship(back_populates="fees")
    billing_period: Mapped[BillingPeriod] = relationship()
    items: Mapped[list[StudentFeeItem]] = relationship(back_populates="student_fee", cascade="all, delete-orphan")
    payments: Mapped[list[Payment]] = relationship(back_populates="student_fee")


class StudentFeeItem(Base):
    """Snapshot of fee line items at generation time (unaffected by future structure edits)."""

    __tablename__ = "student_fee_items"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    student_fee_id: Mapped[int] = mapped_column(ForeignKey("student_fees.id"), nullable=False, index=True)
    fee_type_id: Mapped[int | None] = mapped_column(ForeignKey("fee_types.id"), nullable=True)
    fee_structure_id: Mapped[int | None] = mapped_column(ForeignKey("fee_structures.id"), nullable=True)
    label: Mapped[str] = mapped_column(String(120), nullable=False)
    amount: Mapped[Decimal] = mapped_column(MoneyPaise, nullable=False)

    student_fee: Mapped[StudentFee] = relationship(back_populates="items")


class Payment(Base):
    __tablename__ = "payments"
    __table_args__ = (
        Index("ix_payments_date_status", "payment_date", "status"),
        Index("ix_payments_student_date", "student_id", "payment_date"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    student_fee_id: Mapped[int] = mapped_column(ForeignKey("student_fees.id"), nullable=False, index=True)
    student_id: Mapped[int] = mapped_column(ForeignKey("students.id"), nullable=False, index=True)
    billing_period_id: Mapped[int] = mapped_column(ForeignKey("billing_periods.id"), nullable=False, index=True)
    amount: Mapped[Decimal] = mapped_column(MoneyPaise, nullable=False)
    previously_paid_snapshot: Mapped[Decimal] = mapped_column(MoneyPaise, nullable=False)
    remaining_balance_snapshot: Mapped[Decimal] = mapped_column(MoneyPaise, nullable=False)
    payment_date: Mapped[date] = mapped_column(Date, nullable=False, index=True)
    payment_mode: Mapped[PaymentMode] = mapped_column(SAEnum(PaymentMode), nullable=False, index=True)
    transaction_ref: Mapped[str | None] = mapped_column(String(80), unique=True, nullable=True, index=True)
    idempotency_key: Mapped[str] = mapped_column(String(100), unique=True, nullable=False, index=True)
    notes: Mapped[str | None] = mapped_column(String(255), nullable=True)
    status: Mapped[TransactionStatus] = mapped_column(
        SAEnum(TransactionStatus), default=TransactionStatus.ACTIVE, nullable=False, index=True
    )
    recorded_by_id: Mapped[int | None] = mapped_column(ForeignKey("users.id"), nullable=True)
    reversed_by_id: Mapped[int | None] = mapped_column(ForeignKey("users.id"), nullable=True)
    reversed_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    reversal_reason: Mapped[str | None] = mapped_column(String(255), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow, nullable=False)

    student_fee: Mapped[StudentFee] = relationship(back_populates="payments")
    student: Mapped[Student] = relationship()
    billing_period: Mapped[BillingPeriod] = relationship()
    receipt: Mapped[PaymentReceipt | None] = relationship(back_populates="payment", uselist=False)
    recorded_by: Mapped[User | None] = relationship(foreign_keys=[recorded_by_id])


class PaymentReceipt(Base):
    __tablename__ = "payment_receipts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    receipt_number: Mapped[str] = mapped_column(String(40), unique=True, nullable=False, index=True)
    payment_id: Mapped[int] = mapped_column(ForeignKey("payments.id"), unique=True, nullable=False)
    student_id: Mapped[int] = mapped_column(ForeignKey("students.id"), nullable=False, index=True)
    billing_period_label: Mapped[str] = mapped_column(String(40), nullable=False)
    fee_amount_snapshot: Mapped[Decimal] = mapped_column(MoneyPaise, nullable=False)
    previously_paid_snapshot: Mapped[Decimal] = mapped_column(MoneyPaise, nullable=False)
    current_payment_snapshot: Mapped[Decimal] = mapped_column(MoneyPaise, nullable=False)
    remaining_balance_snapshot: Mapped[Decimal] = mapped_column(MoneyPaise, nullable=False)
    issued_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow, nullable=False)
    verification_code: Mapped[str] = mapped_column(String(32), nullable=False)

    payment: Mapped[Payment] = relationship(back_populates="receipt")
    student: Mapped[Student] = relationship()


class Expense(Base):
    __tablename__ = "expenses"
    __table_args__ = (
        Index("ix_expenses_date_status", "expense_date", "status"),
        Index("ix_expenses_category_date", "category", "expense_date"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    category: Mapped[str] = mapped_column(String(60), nullable=False, index=True)
    description: Mapped[str] = mapped_column(String(255), nullable=False)
    amount: Mapped[Decimal] = mapped_column(MoneyPaise, nullable=False)
    expense_date: Mapped[date] = mapped_column(Date, nullable=False, index=True)
    payment_mode: Mapped[PaymentMode] = mapped_column(SAEnum(PaymentMode), nullable=False)
    reference_number: Mapped[str | None] = mapped_column(String(80), nullable=True, index=True)
    vendor_name: Mapped[str | None] = mapped_column(String(120), nullable=True)
    hostel_id: Mapped[int | None] = mapped_column(ForeignKey("hostels.id"), nullable=True, index=True)
    status: Mapped[TransactionStatus] = mapped_column(
        SAEnum(TransactionStatus), default=TransactionStatus.ACTIVE, nullable=False, index=True
    )
    recorded_by_id: Mapped[int | None] = mapped_column(ForeignKey("users.id"), nullable=True)
    reversed_by_id: Mapped[int | None] = mapped_column(ForeignKey("users.id"), nullable=True)
    reversed_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    reversal_reason: Mapped[str | None] = mapped_column(String(255), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow, nullable=False)

    hostel: Mapped[Hostel | None] = relationship()
    recorded_by: Mapped[User | None] = relationship(foreign_keys=[recorded_by_id])


class Notification(Base):
    __tablename__ = "notifications"
    __table_args__ = (
        Index("ix_notifications_user_read", "user_id", "is_read", "created_at"),
        Index("ix_notifications_student", "student_id", "created_at"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int | None] = mapped_column(ForeignKey("users.id"), nullable=True, index=True)
    student_id: Mapped[int | None] = mapped_column(ForeignKey("students.id"), nullable=True, index=True)
    hostel_id: Mapped[int | None] = mapped_column(ForeignKey("hostels.id"), nullable=True, index=True)
    notification_type: Mapped[NotificationType] = mapped_column(SAEnum(NotificationType), nullable=False)
    title: Mapped[str] = mapped_column(String(140), nullable=False)
    message: Mapped[str] = mapped_column(Text, nullable=False)
    amount_due: Mapped[Decimal | None] = mapped_column(MoneyPaise, nullable=True)
    due_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    dedup_key: Mapped[str | None] = mapped_column(String(140), unique=True, nullable=True)
    is_read: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow, nullable=False)


class AuditLog(Base):
    __tablename__ = "audit_logs"
    __table_args__ = (
        Index("ix_audit_entity", "entity_type", "entity_id"),
        Index("ix_audit_created", "created_at"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    actor_user_id: Mapped[int | None] = mapped_column(ForeignKey("users.id"), nullable=True, index=True)
    actor_name: Mapped[str] = mapped_column(String(120), nullable=False)
    actor_role: Mapped[str] = mapped_column(String(20), nullable=False)
    action: Mapped[str] = mapped_column(String(80), nullable=False, index=True)
    entity_type: Mapped[str] = mapped_column(String(50), nullable=False)
    entity_id: Mapped[str] = mapped_column(String(50), nullable=False)
    summary: Mapped[str] = mapped_column(String(255), nullable=False)
    details_json: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow, nullable=False)
