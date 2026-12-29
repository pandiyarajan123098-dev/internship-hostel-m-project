import React from 'react';
import { Eye, ReceiptText } from 'lucide-react';
import StatusBadge from './StatusBadge';
import { formatDate, formatINR, getInitials } from '../../utils/feeFormat';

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
    <div className="ta-card p-0 overflow-hidden">
      <div className="d-flex align-items-center justify-content-between px-4 py-3 border-bottom">
        <div>
          <h2 className="h6 fw-semibold text-dark mb-0">
            {readOnlyWarden ? 'Assigned Hostel Fee Status' : 'Student Fee Ledger'}
          </h2>
          <p className="text-muted mb-0 mt-1" style={{ fontSize: '0.78rem' }}>
            Showing {start}–{end} of {total.toLocaleString('en-IN')} students
          </p>
        </div>
      </div>

      <div className="hf-table-wrap hf-no-desktop-scroll">
        <table className="hf-table">
          <thead>
            <tr>
              <th className="ps-4">Student ID &amp; Name</th>
              <th>Dept / Year</th>
              <th>Room / Hostel</th>
              {!readOnlyWarden && <th className="text-end">Total Fee</th>}
              {!readOnlyWarden && <th className="text-end">Paid</th>}
              <th className="text-end">Pending</th>
              <th>Due Date</th>
              <th>Status</th>
              <th className="pe-4">{readOnlyWarden ? 'Restriction' : 'Actions'}</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={readOnlyWarden ? 7 : 9} className="text-center py-5 text-muted">
                  Loading student fee records…
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={readOnlyWarden ? 7 : 9} className="text-center py-5 text-muted">
                  No student fee records match your filters.
                </td>
              </tr>
            ) : (
              items.map((r) => (
                <tr key={r.id}>
                  <td className="ps-4">
                    <div className="d-flex align-items-center gap-2">
                      <span className="hf-avatar-soft">{getInitials(r.studentName)}</span>
                      <div>
                        <div className="fw-semibold text-dark text-nowrap">{r.studentName}</div>
                        <div className="text-muted text-nowrap" style={{ fontSize: '0.7rem' }}>
                          {r.studentId}
                          {r.actionRestricted && !readOnlyWarden && (
                            <span className="text-danger fw-semibold ms-1">· Restricted</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="text-nowrap">
                    <div>{r.department}</div>
                    <div className="text-muted" style={{ fontSize: '0.7rem' }}>{r.year}</div>
                  </td>
                  <td className="text-nowrap">
                    <div>{r.roomNumber}</div>
                    <div className="text-muted" style={{ fontSize: '0.7rem' }}>
                      {r.hostelName.split(' ')[0]}
                    </div>
                  </td>
                  {!readOnlyWarden && (
                    <td className="text-end hf-tabular text-nowrap">
                      {formatINR(r.totalAmount, 2)}
                    </td>
                  )}
                  {!readOnlyWarden && (
                    <td className="text-end hf-tabular text-nowrap fw-semibold text-success">
                      {formatINR(r.paidAmount, 2)}
                    </td>
                  )}
                  <td
                    className={`text-end hf-tabular text-nowrap fw-bold ${
                      r.balanceAmount > 0 ? 'text-danger' : 'text-muted'
                    }`}
                  >
                    {formatINR(r.balanceAmount, 2)}
                  </td>
                  <td className="text-nowrap">{formatDate(r.dueDate)}</td>
                  <td className="text-nowrap">
                    <StatusBadge status={r.status} />
                  </td>
                  <td className="pe-4 text-nowrap">
                    {readOnlyWarden ? (
                      r.actionRestricted ? (
                        <div>
                          <StatusBadge status="RESTRICTED" />
                          <div className="text-muted text-truncate" style={{ fontSize: '0.7rem', maxWidth: 160 }}>
                            {r.restrictionReason}
                          </div>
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
                            className="hf-btn-xs"
                          >
                            Record Payment
                          </button>
                        )}
                        {r.payments?.length > 0 && (
                          <button
                            type="button"
                            title="Preview receipt"
                            onClick={() => onPreviewReceipt?.(r.payments[0])}
                            className="hf-btn-icon-xs"
                          >
                            <ReceiptText size={14} />
                          </button>
                        )}
                        <button
                          type="button"
                          title="View student ledger"
                          onClick={() => onViewLedger?.(r)}
                          className="hf-btn-icon-xs"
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

      <div className="d-flex align-items-center justify-content-between px-4 py-3 border-top small text-muted hf-no-print">
        <span>
          Page {page} of {totalPages}
        </span>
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
    </div>
  );
}
