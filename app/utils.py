"""Exact decimal, Indian Rupee formatting, and date/period helpers."""

from __future__ import annotations

from datetime import date, datetime, timezone
from decimal import Decimal, InvalidOperation, ROUND_HALF_UP
import calendar

TWO_PLACES = Decimal("0.01")


def utcnow() -> datetime:
    """Naive UTC timestamp suitable for consistent SQLite storage."""
    return datetime.now(timezone.utc).replace(tzinfo=None)


def today_local() -> date:
    """Current local date used for due-date/overdue checks."""
    return date.today()


def to_decimal(value: Decimal | int | float | str | None) -> Decimal:
    """Convert numeric input safely into a quantized Decimal(0.01)."""
    if value is None or value == "":
        return Decimal("0.00")
    if isinstance(value, Decimal):
        return value.quantize(TWO_PLACES, rounding=ROUND_HALF_UP)
    try:
        return Decimal(str(value)).quantize(TWO_PLACES, rounding=ROUND_HALF_UP)
    except (InvalidOperation, ValueError) as exc:
        raise ValueError(f"Invalid monetary amount: {value!r}") from exc


def to_paise(value: Decimal | int | float | str | None) -> int:
    """Convert INR Decimal/string to exact integer paise."""
    d = to_decimal(value)
    return int((d * 100).to_integral_value(rounding=ROUND_HALF_UP))


def from_paise(paise: int | None) -> Decimal:
    """Convert exact integer paise to Decimal(0.01)."""
    if paise is None:
        return Decimal("0.00")
    return (Decimal(int(paise)) / Decimal(100)).quantize(TWO_PLACES, rounding=ROUND_HALF_UP)


def format_inr(value: Decimal | int | float | str | None, decimals: int = 2) -> str:
    """Format a monetary amount using Indian numbering (e.g., ₹1,23,456.00)."""
    d = to_decimal(value)
    negative = d < 0
    d = abs(d)
    quant = Decimal("1") if decimals == 0 else Decimal("0.01")
    d = d.quantize(quant, rounding=ROUND_HALF_UP)
    text = f"{d:.{decimals}f}"
    if "." in text:
        int_part, dec_part = text.split(".")
    else:
        int_part, dec_part = text, ""

    if len(int_part) > 3:
        last3 = int_part[-3:]
        rest = int_part[:-3]
        groups = []
        while len(rest) > 2:
            groups.insert(0, rest[-2:])
            rest = rest[:-2]
        if rest:
            groups.insert(0, rest)
        formatted_int = ",".join(groups) + "," + last3
    else:
        formatted_int = int_part

    sign = "-" if negative else ""
    suffix = f".{dec_part}" if decimals > 0 else ""
    return f"{sign}₹{formatted_int}{suffix}"


def format_period_label(year: int, month: int) -> str:
    return f"{calendar.month_name[month]} {year}"


def month_bounds(year: int, month: int) -> tuple[date, date]:
    last_day = calendar.monthrange(year, month)[1]
    return date(year, month, 1), date(year, month, last_day)


def format_date_display(d: date | datetime | None) -> str:
    if d is None:
        return "-"
    if isinstance(d, datetime):
        return d.strftime("%d %b %Y, %I:%M %p")
    return d.strftime("%d %B %Y")


def calc_percentage(part: Decimal | int, total: Decimal | int, decimals: int = 1) -> float:
    total_d = Decimal(str(total))
    if total_d <= 0:
        return 0.0
    part_d = Decimal(str(part))
    pct = (part_d / total_d) * Decimal(100)
    return float(pct.quantize(Decimal("0.1") if decimals == 1 else Decimal("0.01"), rounding=ROUND_HALF_UP))
