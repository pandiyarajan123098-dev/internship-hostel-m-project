"""Export service: real ReportLab PDF receipts & financial reports, CSV, and Excel (.xlsx)."""

from __future__ import annotations

import csv
import io
from datetime import datetime
from typing import Any

from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

from app.config import (
    HOSTEL_GSTIN,
    HOSTEL_ORG_ADDRESS,
    HOSTEL_ORG_EMAIL,
    HOSTEL_ORG_NAME,
    HOSTEL_ORG_PHONE,
)
from app.utils import format_inr

PRIMARY_BLUE = colors.HexColor("#1A73E8")
NAVY = colors.HexColor("#0D3B8E")
BG_LIGHT = colors.HexColor("#F6F8FC")
BORDER = colors.HexColor("#E2E8F0")
TEXT_MAIN = colors.HexColor("#0F172A")
TEXT_MUTED = colors.HexColor("#64748B")
GREEN = colors.HexColor("#16A34A")
GREEN_BG = colors.HexColor("#DCFCE7")
RED = colors.HexColor("#DC2626")


def _pdf_money(value: Any) -> str:
    """ReportLab's Helvetica doesn't include ₹ glyph reliably, so use 'Rs. ' inside standard PDF fonts."""
    formatted = format_inr(value, decimals=2)
    return formatted.replace("₹", "Rs. ")


def generate_receipt_pdf(receipt: dict) -> bytes:
    """Build a printable, professional A4 PDF receipt strictly from a saved transaction snapshot."""
    buf = io.BytesIO()
    doc = SimpleDocTemplate(
        buf,
        pagesize=A4,
        leftMargin=18 * mm,
        rightMargin=18 * mm,
        topMargin=16 * mm,
        bottomMargin=16 * mm,
        title=f"Receipt {receipt['receipt_number']}",
    )
    styles = getSampleStyleSheet()
    title_style = ParagraphStyle("HTitle", parent=styles["Heading1"], fontSize=18, textColor=NAVY, spaceAfter=2)
    sub_style = ParagraphStyle("HSub", parent=styles["Normal"], fontSize=9, textColor=TEXT_MUTED, spaceAfter=1)
    label_style = ParagraphStyle("Label", parent=styles["Normal"], fontSize=9, textColor=TEXT_MUTED)
    val_style = ParagraphStyle("Val", parent=styles["Normal"], fontSize=10, textColor=TEXT_MAIN, fontName="Helvetica-Bold")

    story = []

    # Header band
    header_data = [
        [
            Paragraph(f"<b>{HOSTEL_ORG_NAME}</b>", title_style),
            Paragraph(
                f"<b>PAYMENT RECEIPT</b><br/><font size='10' color='#1A73E8'>#{receipt['receipt_number']}</font>",
                ParagraphStyle("RHead", parent=styles["Normal"], alignment=2, fontSize=12, textColor=TEXT_MAIN),
            ),
        ],
        [
            Paragraph(f"{HOSTEL_ORG_ADDRESS}<br/>Phone: {HOSTEL_ORG_PHONE} | Email: {HOSTEL_ORG_EMAIL}<br/>GSTIN: {HOSTEL_GSTIN}", sub_style),
            Paragraph(
                f"Status: <font color='#16A34A'><b>{'COMPLETED' if receipt['payment_status'] == 'ACTIVE' else 'REVERSED'}</b></font><br/>"
                f"Date: {receipt['payment_date']}<br/>Code: {receipt['verification_code']}",
                ParagraphStyle("RMeta", parent=styles["Normal"], alignment=2, fontSize=9, textColor=TEXT_MUTED),
            ),
        ],
    ]
    ht = Table(header_data, colWidths=[105 * mm, 69 * mm])
    ht.setStyle(
        TableStyle(
            [
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("LINEBELOW", (0, 1), (-1, 1), 1.5, PRIMARY_BLUE),
                ("BOTTOMPADDING", (0, 1), (-1, 1), 10),
            ]
        )
    )
    story.append(ht)
    story.append(Spacer(1, 10))

    # Student details box
    stu_data = [
        [Paragraph("Student Name", label_style), Paragraph(receipt["student_name"], val_style),
         Paragraph("Student ID", label_style), Paragraph(receipt["student_code"], val_style)],
        [Paragraph("Hostel / Block", label_style), Paragraph(receipt["hostel_name"], val_style),
         Paragraph("Room Number", label_style), Paragraph(f"{receipt['room_number']} ({receipt['room_type']})", val_style)],
        [Paragraph("Department", label_style), Paragraph(f"{receipt['department']} · {receipt['academic_year']}", val_style),
         Paragraph("Billing Period", label_style), Paragraph(receipt["billing_period_label"], val_style)],
    ]
    st_tbl = Table(stu_data, colWidths=[30 * mm, 57 * mm, 30 * mm, 57 * mm])
    st_tbl.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, -1), BG_LIGHT),
                ("BOX", (0, 0), (-1, -1), 0.6, BORDER),
                ("INNERGRID", (0, 0), (-1, -1), 0.4, BORDER),
                ("TOPPADDING", (0, 0), (-1, -1), 7),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 7),
                ("LEFTPADDING", (0, 0), (-1, -1), 8),
                ("RIGHTPADDING", (0, 0), (-1, -1), 8),
                ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
            ]
        )
    )
    story.append(st_tbl)
    story.append(Spacer(1, 12))

    # Fee breakdown table
    item_rows = [["Fee Description", "Amount (INR)"]]
    if receipt.get("items"):
        for it in receipt["items"]:
            item_rows.append([it["label"], _pdf_money(it["amount"])])
    else:
        item_rows.append([f"Hostel Fee ({receipt['billing_period_label']})", _pdf_money(receipt["fee_amount"])])

    item_rows.append(["Total Assigned Fee", _pdf_money(receipt["fee_amount"])])
    it_tbl = Table(item_rows, colWidths=[124 * mm, 50 * mm])
    it_tbl.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), NAVY),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                ("FONTSIZE", (0, 0), (-1, -1), 9.5),
                ("ALIGN", (1, 0), (1, -1), "RIGHT"),
                ("TOPPADDING", (0, 0), (-1, -1), 7),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 7),
                ("LEFTPADDING", (0, 0), (-1, -1), 8),
                ("RIGHTPADDING", (0, 0), (-1, -1), 8),
                ("LINEBELOW", (0, 0), (-1, -2), 0.5, BORDER),
                ("BACKGROUND", (0, -1), (-1, -1), BG_LIGHT),
                ("FONTNAME", (0, -1), (-1, -1), "Helvetica-Bold"),
                ("BOX", (0, 0), (-1, -1), 0.6, BORDER),
            ]
        )
    )
    story.append(it_tbl)
    story.append(Spacer(1, 12))

    # Payment summary
    sum_rows = [
        ["Payment Mode", receipt["payment_mode"].replace("_", " "), "Previously Paid", _pdf_money(receipt["previously_paid"])],
        ["Transaction Ref", receipt["transaction_ref"], "Current Payment", _pdf_money(receipt["current_payment"])],
        ["Recorded By", receipt["recorded_by"], "Remaining Balance", _pdf_money(receipt["remaining_balance"])],
    ]
    sm_tbl = Table(sum_rows, colWidths=[34 * mm, 53 * mm, 37 * mm, 50 * mm])
    sm_tbl.setStyle(
        TableStyle(
            [
                ("FONTSIZE", (0, 0), (-1, -1), 9.5),
                ("TEXTCOLOR", (0, 0), (0, -1), TEXT_MUTED),
                ("TEXTCOLOR", (2, 0), (2, -1), TEXT_MUTED),
                ("FONTNAME", (1, 0), (1, -1), "Helvetica-Bold"),
                ("FONTNAME", (3, 0), (3, -1), "Helvetica-Bold"),
                ("ALIGN", (3, 0), (3, -1), "RIGHT"),
                ("BACKGROUND", (2, 1), (3, 1), GREEN_BG),
                ("TEXTCOLOR", (3, 1), (3, 1), GREEN),
                ("BOX", (0, 0), (-1, -1), 0.6, BORDER),
                ("INNERGRID", (0, 0), (-1, -1), 0.4, BORDER),
                ("TOPPADDING", (0, 0), (-1, -1), 7),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 7),
                ("LEFTPADDING", (0, 0), (-1, -1), 8),
                ("RIGHTPADDING", (0, 0), (-1, -1), 8),
            ]
        )
    )
    story.append(sm_tbl)

    if receipt.get("notes"):
        story.append(Spacer(1, 8))
        story.append(Paragraph(f"<b>Notes:</b> {receipt['notes']}", sub_style))

    story.append(Spacer(1, 20))
    story.append(
        Paragraph(
            "This is a computer-generated official receipt from HostelFlow (Flowboard) and does not require a physical signature. "
            f"Generated on {datetime.now().strftime('%d %b %Y, %I:%M %p')}. Verification Code: {receipt['verification_code']}",
            ParagraphStyle("Foot", parent=styles["Normal"], fontSize=8, textColor=TEXT_MUTED, alignment=1),
        )
    )

    doc.build(story)
    return buf.getvalue()


def generate_financial_report_pdf(
    *,
    title: str,
    period_label: str,
    overview: dict,
    rows_title: str,
    headers: list[str],
    rows: list[list[Any]],
) -> bytes:
    """Generate a clean ReportLab PDF financial report with header, totals, and tabular data."""
    buf = io.BytesIO()
    doc = SimpleDocTemplate(
        buf,
        pagesize=A4,
        leftMargin=14 * mm,
        rightMargin=14 * mm,
        topMargin=14 * mm,
        bottomMargin=14 * mm,
        title=title,
    )
    styles = getSampleStyleSheet()
    story = [
        Paragraph(f"<b>{HOSTEL_ORG_NAME}</b>", ParagraphStyle("Org", parent=styles["Normal"], fontSize=10, textColor=PRIMARY_BLUE)),
        Paragraph(f"<b>{title}</b>", ParagraphStyle("Title", parent=styles["Heading1"], fontSize=18, textColor=NAVY, spaceAfter=2)),
        Paragraph(
            f"Period: {period_label} | Generated: {datetime.now().strftime('%d %b %Y, %I:%M %p')}",
            ParagraphStyle("Meta", parent=styles["Normal"], fontSize=9, textColor=TEXT_MUTED, spaceAfter=10),
        ),
    ]

    # Financial summary cards strip
    kpi_rows = [
        ["Total Fees Assigned", "Actual Revenue Collected", "Outstanding Fees", "Total Expenses", "Net Cash Income"],
        [
            _pdf_money(overview.get("total_fees_assigned", overview.get("total_assigned", 0))),
            _pdf_money(overview.get("total_revenue_collected", overview.get("total_collected", 0))),
            _pdf_money(overview.get("outstanding_fees", overview.get("pending_amount", 0))),
            _pdf_money(overview.get("total_expenses", 0)),
            _pdf_money(overview.get("net_income", 0)),
        ],
    ]
    kt = Table(kpi_rows, colWidths=[36 * mm] * 5)
    kt.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), BG_LIGHT),
                ("TEXTCOLOR", (0, 0), (-1, 0), TEXT_MUTED),
                ("FONTSIZE", (0, 0), (-1, 0), 7.5),
                ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                ("FONTSIZE", (0, 1), (-1, 1), 9.5),
                ("FONTNAME", (0, 1), (-1, 1), "Helvetica-Bold"),
                ("TEXTCOLOR", (1, 1), (1, 1), GREEN),
                ("TEXTCOLOR", (2, 1), (2, 1), RED),
                ("TEXTCOLOR", (4, 1), (4, 1), PRIMARY_BLUE),
                ("ALIGN", (0, 0), (-1, -1), "CENTER"),
                ("BOX", (0, 0), (-1, -1), 0.6, BORDER),
                ("INNERGRID", (0, 0), (-1, -1), 0.4, BORDER),
                ("TOPPADDING", (0, 0), (-1, -1), 6),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
            ]
        )
    )
    story.append(kt)
    story.append(Spacer(1, 12))

    story.append(Paragraph(f"<b>{rows_title}</b>", ParagraphStyle("Sec", parent=styles["Heading2"], fontSize=12, textColor=TEXT_MAIN, spaceAfter=6)))

    table_data = [headers] + [[str(c) for c in r] for r in rows]
    col_w = (182 * mm) / max(1, len(headers))
    dt = Table(table_data, colWidths=[col_w] * len(headers), repeatRows=1)
    dt.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), NAVY),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                ("FONTSIZE", (0, 0), (-1, -1), 7.5),
                ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, BG_LIGHT]),
                ("BOX", (0, 0), (-1, -1), 0.5, BORDER),
                ("INNERGRID", (0, 0), (-1, -1), 0.3, BORDER),
                ("TOPPADDING", (0, 0), (-1, -1), 4),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
                ("LEFTPADDING", (0, 0), (-1, -1), 4),
                ("RIGHTPADDING", (0, 0), (-1, -1), 4),
            ]
        )
    )
    story.append(dt)
    story.append(Spacer(1, 10))
    story.append(
        Paragraph(
            f"Note: Net Cash Income = Actual Collections - Recorded Expenses. Unpaid fees are excluded from revenue. Total records exported: {len(rows)}.",
            ParagraphStyle("Note", parent=styles["Normal"], fontSize=7.5, textColor=TEXT_MUTED),
        )
    )
    doc.build(story)
    return buf.getvalue()


def generate_csv_bytes(headers: list[str], rows: list[list[Any]]) -> bytes:
    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow(headers)
    for row in rows:
        writer.writerow(row)
    return buf.getvalue().encode("utf-8-sig")


def generate_excel_bytes(
    *,
    sheet_title: str,
    report_title: str,
    period_label: str,
    summary_pairs: list[tuple[str, Any]],
    headers: list[str],
    rows: list[list[Any]],
) -> bytes:
    wb = Workbook()
    ws = wb.active
    ws.title = sheet_title[:31]

    header_fill = PatternFill(start_color="0D3B8E", end_color="0D3B8E", fill_type="solid")
    sub_fill = PatternFill(start_color="F6F8FC", end_color="F6F8FC", fill_type="solid")
    bold_white = Font(color="FFFFFF", bold=True, size=10)

    ws.append([HOSTEL_ORG_NAME])
    ws["A1"].font = Font(bold=True, size=13, color="1A73E8")
    ws.append([report_title])
    ws["A2"].font = Font(bold=True, size=15, color="0F172A")
    ws.append([f"Period: {period_label} | Generated: {datetime.now().strftime('%d %b %Y, %I:%M %p')}"])
    ws["A3"].font = Font(size=9, color="64748B")
    ws.append([])

    for k, v in summary_pairs:
        ws.append([k, v])
        r = ws.max_row
        ws.cell(row=r, column=1).fill = sub_fill
        ws.cell(row=r, column=1).font = Font(bold=True, size=10)
    ws.append([])

    ws.append(headers)
    hdr_row = ws.max_row
    for col_idx in range(1, len(headers) + 1):
        cell = ws.cell(row=hdr_row, column=col_idx)
        cell.fill = header_fill
        cell.font = bold_white
        cell.alignment = Alignment(horizontal="center")

    for row in rows:
        ws.append(list(row))

    for col in ws.columns:
        max_len = 12
        col_letter = col[0].column_letter
        for cell in col:
            if cell.value is not None:
                max_len = max(max_len, min(42, len(str(cell.value)) + 2))
        ws.column_dimensions[col_letter].width = max_len

    buf = io.BytesIO()
    wb.save(buf)
    return buf.getvalue()
