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
    <section className="ta-card" aria-label="Pending Fee Report">
      <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-2 mb-3">
        <div>
          <h2 className="h6 fw-semibold text-dark mb-0">Pending Fee Report</h2>
          <p className="text-muted small mb-0 ta-tabular">
            {total.toLocaleString('en-IN')} student(s) with pending dues · Total:{' '}
            <strong className="text-danger">{formatINR(totalPendingAmount)}</strong>
          </p>
        </div>
        <select
          value={statusFilter}
          onChange={(e) => onStatusChange(e.target.value)}
          className="form-select form-select-sm hf-no-print"
          style={{ width: 'auto', minWidth: 150 }}
          aria-label="Filter pending status"
        >
          <option value="">All Pending</option>
          <option value="OVERDUE">Overdue Only</option>
          <option value="PARTIALLY_PAID">Partially Paid</option>
          <option value="PENDING">Pending (Not Due)</option>
        </select>
      </div>

      {/* Desktop & Tablet Table */}
      <div className="d-none d-md-block ta-table-wrap ta-scrollbar">
        <table className="table ta-table hf-fee-table">
          <thead>
            <tr>
              <th>Student</th>
              <th>Room / Hostel</th>
              <th>Billing Period</th>
              <th className="text-end">Total</th>
              <th className="text-end">Paid</th>
              <th className="text-end">Pending</th>
              <th>Due Date</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td colSpan={8} className="text-center text-muted py-4">
                  No pending fee balances found.
                </td>
              </tr>
            ) : (
              items.map((r) => (
                <tr key={r.id}>
                  <td className="text-nowrap">
                    <div className="d-flex align-items-center gap-2">
                      <span className="hf-avatar-sm">{getInitials(r.studentName)}</span>
                      <div>
                        <div className="fw-medium text-dark">{r.studentName}</div>
                        <div className="text-muted" style={{ fontSize: '0.72rem' }}>{r.studentId}</div>
                      </div>
                    </div>
                  </td>
                  <td className="text-nowrap">
                    <div>{r.roomNumber}</div>
                    <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                      {r.hostelName.split(' ')[0]}
                    </div>
                  </td>
                  <td className="text-nowrap">{r.billingPeriodLabel}</td>
                  <td className="text-end ta-tabular text-nowrap">{formatINR(r.totalAmount)}</td>
                  <td className="text-end ta-tabular text-nowrap text-success fw-medium">{formatINR(r.paidAmount)}</td>
                  <td className="text-end ta-tabular text-nowrap text-danger fw-semibold">{formatINR(r.balanceAmount)}</td>
                  <td className="text-nowrap text-muted">{formatDate(r.dueDate)}</td>
                  <td className="text-nowrap"><StatusBadge status={r.status} /></td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Stacked List */}
      <div className="d-md-none d-flex flex-column gap-2">
        {items.length === 0 ? (
          <p className="text-center text-muted small py-4 mb-0">No pending fee balances found.</p>
        ) : (
          items.map((r) => (
            <div key={r.id} className="border bg-white p-3" style={{ borderRadius: '6px' }}>
              <div className="d-flex justify-content-between align-items-start gap-2 mb-1">
                <div className="min-w-0">
                  <div className="small fw-semibold text-dark text-truncate">{r.studentName}</div>
                  <div className="text-muted" style={{ fontSize: '0.74rem' }}>
                    {r.studentId} · {r.roomNumber} · {r.billingPeriodLabel}
                  </div>
                </div>
                <StatusBadge status={r.status} />
              </div>
              <div className="d-flex justify-content-between small ta-tabular mt-1">
                <span className="text-muted">Due {formatDate(r.dueDate)}</span>
                <span className="fw-bold text-danger">{formatINR(r.balanceAmount)}</span>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="d-flex align-items-center justify-content-between pt-3 mt-2 border-top small text-muted hf-no-print hf-pagination-bar">
        <span>Page {page} of {totalPages}</span>
        <div className="d-flex gap-2">
          <button type="button" disabled={page <= 1} onClick={() => onPageChange(page - 1)} className="btn btn-sm btn-ta-outline px-3">Previous</button>
          <button type="button" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)} className="btn btn-sm btn-ta-outline px-3">Next</button>
        </div>
      </div>
    </section>
  );
}
