import React from 'react';
import StatusBadge from '../fees/StatusBadge';
import { formatDate, formatINR, getInitials } from '../../utils/feeFormat';

export default function PendingFeeReport({
  items = [],
  total = 0,
  totalPendingAmount = 0,
  page = 1,
  totalPages = 1,
  statusFilter = '',
  onStatusChange,
  onPageChange,
}) {
  return (
    <div className="ta-card p-0 overflow-hidden">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 px-4 py-3 border-bottom">
        <div>
          <h2 className="h6 fw-semibold text-dark mb-0">Pending Fee Report</h2>
          <p className="text-muted mb-0 mt-1 hf-tabular" style={{ fontSize: '0.78rem' }}>
            {total.toLocaleString('en-IN')} student(s) with pending dues · Total:{' '}
            <strong className="text-danger">{formatINR(totalPendingAmount)}</strong>
          </p>
        </div>
        <select
          value={statusFilter}
          onChange={(e) => onStatusChange(e.target.value)}
          className="form-select hf-filter-select hf-no-print"
          style={{ width: 'auto' }}
        >
          <option value="">All Pending</option>
          <option value="OVERDUE">Overdue Only</option>
          <option value="PARTIALLY_PAID">Partially Paid</option>
          <option value="PENDING">Pending (Not Due)</option>
        </select>
      </div>

      <div className="hf-table-wrap hf-no-desktop-scroll">
        <table className="hf-table">
          <thead>
            <tr>
              <th className="ps-4">Student</th>
              <th>Room / Hostel</th>
              <th>Billing Period</th>
              <th className="text-end">Total</th>
              <th className="text-end">Paid</th>
              <th className="text-end">Pending</th>
              <th>Due Date</th>
              <th className="pe-4">Status</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td colSpan={8} className="text-center py-5 text-muted">
                  No pending fee balances found.
                </td>
              </tr>
            ) : (
              items.map((r) => (
                <tr key={r.id}>
                  <td className="ps-4 text-nowrap">
                    <div className="d-flex align-items-center gap-2">
                      <span className="hf-avatar-soft">{getInitials(r.studentName)}</span>
                      <div>
                        <div className="fw-semibold text-dark">{r.studentName}</div>
                        <div className="text-muted" style={{ fontSize: '0.7rem' }}>{r.studentId}</div>
                      </div>
                    </div>
                  </td>
                  <td className="text-nowrap">
                    <div>{r.roomNumber}</div>
                    <div className="text-muted" style={{ fontSize: '0.7rem' }}>{r.hostelName.split(' ')[0]}</div>
                  </td>
                  <td className="text-nowrap">{r.billingPeriodLabel}</td>
                  <td className="text-end hf-tabular text-nowrap">{formatINR(r.totalAmount)}</td>
                  <td className="text-end hf-tabular text-nowrap text-success fw-medium">{formatINR(r.paidAmount)}</td>
                  <td className="text-end hf-tabular text-nowrap text-danger fw-bold">{formatINR(r.balanceAmount)}</td>
                  <td className="text-nowrap">{formatDate(r.dueDate)}</td>
                  <td className="pe-4 text-nowrap"><StatusBadge status={r.status} /></td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="d-flex align-items-center justify-content-between px-4 py-3 border-top small text-muted hf-no-print">
        <span>Page {page} of {totalPages}</span>
        <div className="d-flex gap-2">
          <button type="button" disabled={page <= 1} onClick={() => onPageChange(page - 1)} className="btn btn-sm btn-ta-outline px-3">Previous</button>
          <button type="button" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)} className="btn btn-sm btn-ta-outline px-3">Next</button>
        </div>
      </div>
    </div>
  );
}
