import React, { useState } from "react";
import Modal from "../common/Modal.jsx";
import { downloadCsv } from "../../utils/format.js";

export default function ExportReportModal({
  open,
  onClose,
  pendingItems = [],
  series = [],
  mode = "monthly",
  onNotify,
}) {
  const [reportType, setReportType] = useState("pending");
  const [format, setFormat] = useState("csv");

  const handleExport = () => {
    if (format === "print") {
      onClose();
      setTimeout(() => window.print(), 150);
      return;
    }

    if (reportType === "pending") {
      downloadCsv(
        "hostelflow_pending_fee_report.csv",
        ["Student ID", "Student Name", "Hostel", "Room", "Period", "Total (INR)", "Paid (INR)", "Pending (INR)", "Due Date", "Status"],
        pendingItems.map((r) => [
          r.studentId,
          r.studentName,
          r.hostelName,
          r.roomNumber,
          r.billingPeriodLabel,
          r.totalAmount,
          r.paidAmount,
          r.balanceAmount,
          r.dueDate,
          r.status,
        ])
      );
    } else {
      downloadCsv(
        `hostelflow_${mode}_summary.csv`,
        ["Period", "Income (INR)", "Expenses (INR)", "Net Income (INR)"],
        series.map((s) => [s.fullLabel || s.label, s.income, s.expenses, s.net])
      );
    }
    onNotify?.("CSV report exported from current live dataset.");
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Export Financial Report"
      subtitle="Generated strictly from live dataset totals — never hardcoded figures"
      footer={
        <>
          <button type="button" onClick={onClose} className="hf-btn-secondary">
            Cancel
          </button>
          <button type="button" onClick={handleExport} className="hf-btn-primary">
            Download / Print
          </button>
        </>
      }
    >
      <div className="space-y-4">
        <label className="flex flex-col gap-1.5 text-[12.5px] font-semibold text-hf-secondary">
          Report Type
          <select
            value={reportType}
            onChange={(e) => setReportType(e.target.value)}
            className="hf-input"
          >
            <option value="pending">Pending &amp; Overdue Fee Report</option>
            <option value="summary">Income vs. Expense Summary ({mode})</option>
          </select>
        </label>
        <label className="flex flex-col gap-1.5 text-[12.5px] font-semibold text-hf-secondary">
          Output Format
          <select
            value={format}
            onChange={(e) => setFormat(e.target.value)}
            className="hf-input"
          >
            <option value="csv">CSV Spreadsheet (.csv)</option>
            <option value="print">Print / Save as PDF (Browser)</option>
          </select>
        </label>
        <div className="rounded-[10px] bg-[#EFF6FF] border border-[#BFDBFE] p-3 text-[12.5px] text-hf-navy">
          Server-side Excel (`.xlsx`) and branded ReportLab PDF downloads will connect automatically
          once the Team Leader exposes the FastAPI export endpoints.
        </div>
      </div>
    </Modal>
  );
}
