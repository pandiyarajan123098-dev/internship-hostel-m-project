import React, { useState } from 'react';
import Modal from '../fees/Modal';
import { downloadCsv } from '../../utils/feeFormat';

export default function ExportReportModal({
  open,
  onClose,
  pendingItems = [],
  series = [],
  mode = 'monthly',
  onNotify,
}) {
  const [reportType, setReportType] = useState('pending');
  const [format, setFormat] = useState('csv');

  const handleExport = () => {
    if (format === 'print') {
      onClose();
      setTimeout(() => window.print(), 150);
      return;
    }

    if (reportType === 'pending') {
      downloadCsv(
        'hostelflow_pending_fee_report.csv',
        ['Student ID', 'Student Name', 'Hostel', 'Room', 'Period', 'Total (INR)', 'Paid (INR)', 'Pending (INR)', 'Due Date', 'Status'],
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
        ['Period', 'Income (INR)', 'Expenses (INR)', 'Net Income (INR)'],
        series.map((s) => [s.fullLabel || s.label, s.income, s.expenses, s.net])
      );
    }
    onNotify?.('CSV report exported from current live dataset.');
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Export Financial Report"
      subtitle="Generated strictly from live dataset totals"
      footer={
        <>
          <button type="button" onClick={onClose} className="btn btn-ta-outline">Cancel</button>
          <button type="button" onClick={handleExport} className="btn btn-ta-primary">Download / Print</button>
        </>
      }
    >
      <div>
        <label className="form-label small fw-semibold text-muted">Report Type</label>
        <select className="form-select" value={reportType} onChange={(e) => setReportType(e.target.value)}>
          <option value="pending">Pending &amp; Overdue Fee Report</option>
          <option value="summary">Income vs. Expense Summary ({mode})</option>
        </select>
      </div>
      <div>
        <label className="form-label small fw-semibold text-muted">Output Format</label>
        <select className="form-select" value={format} onChange={(e) => setFormat(e.target.value)}>
          <option value="csv">CSV Spreadsheet (.csv)</option>
          <option value="print">Print / Save as PDF (Browser)</option>
        </select>
      </div>
      <div className="hf-banner-info">
        Server-side Excel (`.xlsx`) and branded PDF downloads connect once the Team Leader exposes the FastAPI export endpoints.
      </div>
    </Modal>
  );
}
