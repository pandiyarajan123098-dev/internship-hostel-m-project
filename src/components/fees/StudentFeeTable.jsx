import React from 'react';
import { Eye, ReceiptText } from 'lucide-react';
import StatusBadge from './StatusBadge';
import { formatDate, formatINR, getInitials } from '../../utils/feeFormat';

/**
 * Matches pandi-fmsg's FoodItemsCard.jsx native .ta-table-wrap / .ta-table pattern:
 *   - Desktop/Tablet: clean .ta-table with .ta-pill status badges & full unclipped buttons
 *   - Mobile (< md): stacked card list with zero horizontal overflow
 */
export default function StudentFeeTable({
  items = [],
  total = 0,
  page = 1,
  pageSize = 10,
  totalPages = 1,
  loading = false,
  onPageChange,
  onRecordPayment,
  onPreviewReceipt,
  onViewLedger,
  readOnlyWarden = false,
}) {
  const start = total ? (page - 1) * pageSize + 1 : 0;
  const end = Math.min(total, page * pageSize);

  return (
    <section className="ta-card" aria-label={readOnlyWarden ? 'Assigned Hostel Fee Status' : 'Student Fee Ledger'}>
      <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-2 mb-3">
        <div>
          <h2 className="h6 fw-semibold text-dark mb-0">
            {readOnlyWarden ? 'Assigned Hostel Fee Status' : 'Student Fee Ledger'}
          </h2>
          <p className="text-muted small mb-0">
            Showing {start}–{end} of {total.toLocaleString('en-IN')} students.
          </p>
        </div>
      </div>

      {/* Desktop & Tablet Table */}
      <div className="d-none d-md-block ta-table-wrap ta-scrollbar">
        <table className="table ta-table hf-fee-table">
          <thead>
            <tr>
              <th>Student</th>
              <th>Dept / Year</th>
              <th>Room / Hostel</th>
              {!readOnlyWarden && <th className="text-end">Total Fee</th>}
              {!readOnlyWarden && <th className="text-end">Paid</th>}
              <th className="text-end">Pending</th>
              <th>Due Date</th>
              <th>Status</th>
              <th className="text-end">{readOnlyWarden ? 'Restriction' : 'Actions'}</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={readOnlyWarden ? 7 : 9} className="text-center text-muted py-5">
                  Loading student fee records…
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={readOnlyWarden ? 7 : 9} className="text-center text-muted py-5">
                  No student fee records match your filters.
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
                        <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                          {r.studentId}
                          {r.actionRestricted && !readOnlyWarden && (
                            <span className="text-danger fw-medium ms-1">· Restricted</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="text-nowrap">
                    <div>{r.department}</div>
                    <div className="text-muted" style={{ fontSize: '0.72rem' }}>{r.year}</div>
                  </td>
                  <td className="text-nowrap">
                    <div>{r.roomNumber}</div>
                    <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                      {r.hostelName.split(' ')[0]}
                    </div>
                  </td>
                  {!readOnlyWarden && (
                    <td className="text-end ta-tabular text-nowrap">
                      {formatINR(r.totalAmount, 2)}
                    </td>
                  )}
                  {!readOnlyWarden && (
                    <td className="text-end ta-tabular text-nowrap text-success fw-medium">
                      {formatINR(r.paidAmount, 2)}
                    </td>
                  )}
                  <td
                    className={`text-end ta-tabular text-nowrap fw-semibold ${
                      r.balanceAmount > 0 ? 'text-danger' : 'text-muted'
                    }`}
                  >
                    {formatINR(r.balanceAmount, 2)}
                  </td>
                  <td className="text-nowrap text-muted">{formatDate(r.dueDate)}</td>
                  <td className="text-nowrap">
                    <StatusBadge status={r.status} />
                  </td>
                  <td className="text-end text-nowrap">
                    {readOnlyWarden ? (
                      r.actionRestricted ? (
                        <div className="d-inline-flex flex-column align-items-end">
                          <StatusBadge status="RESTRICTED" />
                          <span className="text-muted text-truncate mt-1" style={{ fontSize: '0.7rem', maxWidth: 160 }}>
                            {r.restrictionReason}
                          </span>
                        </div>
                      ) : (
                        <span className="text-muted small">None</span>
                      )
                    ) : (
                      <div className="d-inline-flex align-items-center gap-1 hf-no-print">
                        {r.balanceAmount > 0 && (
                          <button
                            type="button"
                            onClick={() => onRecordPayment?.(r)}
                            className="btn btn-sm btn-ta-outline text-nowrap px-2 py-1"
                            style={{ fontSize: '0.75rem' }}
                          >
                            Record Payment
                          </button>
                        )}
                        {r.payments?.length > 0 && (
                          <button
                            type="button"
                            title="Preview receipt"
                            onClick={() => onPreviewReceipt?.(r.payments[0])}
                            className="btn btn-sm btn-ta-outline p-1"
                          >
                            <ReceiptText size={14} />
                          </button>
                        )}
                        <button
                          type="button"
                          title="View student ledger"
                          onClick={() => onViewLedger?.(r)}
                          className="btn btn-sm btn-ta-outline p-1"
                        >
                          <Eye size={14} />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Stacked List (matching FoodItemsCard.jsx) */}
      <div className="d-md-none d-flex flex-column gap-2">
        {loading ? (
          <p className="text-center text-muted small py-4 mb-0">Loading…</p>
        ) : items.length === 0 ? (
          <p className="text-center text-muted small py-4 mb-0">No student fee records found.</p>
        ) : (
          items.map((r) => (
            <div key={r.id} className="border bg-white p-3" style={{ borderRadius: '6px' }}>
              <div className="d-flex align-items-start justify-content-between gap-2 mb-2">
                <div className="min-w-0">
                  <div className="small fw-semibold text-dark text-truncate">{r.studentName}</div>
                  <div className="text-muted" style={{ fontSize: '0.74rem' }}>
                    {r.studentId} · {r.roomNumber} · {r.department}
                  </div>
                </div>
                <StatusBadge status={r.status} />
              </div>
              <div className="d-flex justify-content-between small ta-tabular mb-2">
                <span className="text-muted">Due {formatDate(r.dueDate)}</span>
                <span className={`fw-bold ${r.balanceAmount > 0 ? 'text-danger' : 'text-success'}`}>
                  Pending: {formatINR(r.balanceAmount, 2)}
                </span>
              </div>
              {!readOnlyWarden && (
                <div className="d-flex gap-2">
                  {r.balanceAmount > 0 && (
                    <button type="button" onClick={() => onRecordPayment?.(r)} className="btn btn-sm btn-ta-primary flex-grow-1 hf-btn-touch">
                      Record Payment
                    </button>
                  )}
                  <button type="button" onClick={() => onViewLedger?.(r)} className="btn btn-sm btn-ta-outline hf-btn-touch">
                    Ledger
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Pagination */}
      <div className="d-flex align-items-center justify-content-between pt-3 mt-2 border-top small text-muted hf-no-print hf-pagination-bar">
        <span>Page {page} of {totalPages}</span>
        <div className="d-flex gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            className="btn btn-sm btn-ta-outline px-3"
          >
            Previous
          </button>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            className="btn btn-sm btn-ta-outline px-3"
          >
            Next
          </button>
        </div>
      </div>
    </section>
  );
}
