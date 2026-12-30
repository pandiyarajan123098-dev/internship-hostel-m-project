"""Pydantic schemas for strict API request validation and clean JSON serialization."""

from __future__ import annotations

from datetime import date
from decimal import Decimal
from typing import Optional
from pydantic import BaseModel, Field, field_validator

from app.models import BillingFrequency, PaymentMode


class LoginRequest(BaseModel):
    email: str = Field(..., min_length=3, max_length=160)
    password: str = Field(..., min_length=1, max_length=128)


class FeeTypeCreate(BaseModel):
    code: str = Field(..., min_length=2, max_length=40)
    name: str = Field(..., min_length=2, max_length=100)
    description: Optional[str] = Field(default=None, max_length=255)
    is_recurring: bool = True


class FeeTypeUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=2, max_length=100)
    description: Optional[str] = Field(default=None, max_length=255)
    is_recurring: Optional[bool] = None
    is_active: Optional[bool] = None


class FeeStructureCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    fee_type_id: int
    amount: Decimal = Field(..., gt=0)
    billing_frequency: BillingFrequency = BillingFrequency.MONTHLY
    hostel_id: Optional[int] = None
    room_type: Optional[str] = Field(default=None, max_length=30)
    academic_year: Optional[str] = Field(default=None, max_length=20)
    due_day_of_month: int = Field(default=10, ge=1, le=28)
    effective_from: date
    effective_to: Optional[date] = None

    @field_validator("amount")
    @classmethod
    def check_precision(cls, v: Decimal) -> Decimal:
        return v.quantize(Decimal("0.01"))


class FeeStructureUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=2, max_length=120)
    amount: Optional[Decimal] = Field(default=None, gt=0)
    billing_frequency: Optional[BillingFrequency] = None
    hostel_id: Optional[int] = None
    room_type: Optional[str] = Field(default=None, max_length=30)
    academic_year: Optional[str] = Field(default=None, max_length=20)
    due_day_of_month: Optional[int] = Field(default=None, ge=1, le=28)
    effective_from: Optional[date] = None
    effective_to: Optional[date] = None
    is_active: Optional[bool] = None


class FeeLineInput(BaseModel):
    label: str = Field(..., min_length=1, max_length=120)
    amount: Decimal = Field(..., gt=0)
    fee_type_id: Optional[int] = None


class GenerateFeesRequest(BaseModel):
    year: int = Field(..., ge=2020, le=2035)
    month: int = Field(..., ge=1, le=12)
    due_date: Optional[date] = None
    scope: str = Field(default="ALL", pattern="^(ALL|HOSTEL|YEAR|STUDENTS)$")
    hostel_id: Optional[int] = None
    academic_year: Optional[str] = None
    student_ids: Optional[list[int]] = None
    fee_structure_ids: Optional[list[int]] = None
    custom_items: Optional[list[FeeLineInput]] = None
    dry_run: bool = False
    send_notifications: bool = True
    notes: Optional[str] = Field(default=None, max_length=255)


class RecordPaymentRequest(BaseModel):
    student_fee_id: int
    amount: Decimal = Field(..., gt=0)
    payment_date: date
    payment_mode: PaymentMode
    transaction_ref: Optional[str] = Field(default=None, max_length=80)
    idempotency_key: str = Field(..., min_length=8, max_length=100)
    notes: Optional[str] = Field(default=None, max_length=255)

    @field_validator("amount")
    @classmethod
    def quantize_amount(cls, v: Decimal) -> Decimal:
        v = v.quantize(Decimal("0.01"))
        if v <= 0:
            raise ValueError("Payment amount must be greater than zero.")
        return v

    @field_validator("transaction_ref")
    @classmethod
    def clean_ref(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return None
        v = v.strip()
        return v or None


class ReverseTransactionRequest(BaseModel):
    reason: str = Field(..., min_length=4, max_length=255)


class StudentRestrictionRequest(BaseModel):
    action_restricted: bool
    restriction_reason: Optional[str] = Field(default=None, max_length=255)


class ExpenseCreate(BaseModel):
    category: str = Field(..., min_length=2, max_length=60)
    description: str = Field(..., min_length=2, max_length=255)
    amount: Decimal = Field(..., gt=0)
    expense_date: date
    payment_mode: PaymentMode = PaymentMode.BANK_TRANSFER
    reference_number: Optional[str] = Field(default=None, max_length=80)
    vendor_name: Optional[str] = Field(default=None, max_length=120)
    hostel_id: Optional[int] = None


class FeeAdjustmentRequest(BaseModel):
    amount: Decimal = Field(..., gt=0)
    reason: str = Field(..., min_length=4, max_length=255)
