import React from 'react';
import Modal from './Modal';
import StatusBadge from './StatusBadge';
import { formatDate, formatINR } from '../../utils/feeFormat';

export default function StudentLedgerModal({
  open,
  onClose,
  feeRow,
  onReversePayment,
  onPreviewReceipt,
}) {
  if (!feeRow) return null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title={`${feeRow.studentName} (${feeRow.studentId})`}
      subtitle={`${feeRow.hostelName} · Room ${feeRow.roomNumber} · ${feeRow.department} (${feeRow.year})`}
      footer={
        <button type="button" onClick={onClose} className="btn btn-ta-outline">
          Close
        </button>
      }
    >
      <div className="row g-3">
        <div className="col-sm-4">
          <div className="border bg-light rounded-2 p-3">
            <div className="text-muted small">Total Assigned</div>
            <div className="fs-5 fw-bold ta-tabular">{formatINR(feeRow.totalAmount, 2)}</div>
          </div>
        </div>
        <div className="col-sm-4">
          <div className="border bg-light rounded-2 p-3">
            <div className="text-muted small">Total Paid</div>
            <div className="fs-5 fw-bold text-success ta-tabular">{formatINR(feeRow.paidAmount, 2)}</div>
          </div>
        </div>
        <div className="col-sm-4">
          <div className="border bg-light rounded-2 p-3">
            <div className="text-muted small">Remaining Balance</div>
            <div className="fs-5 fw-bold text-danger ta-tabular">{formatINR(feeRow.balanceAmount, 2)}</div>
          </div>
        </div>
      </div>

      <div className="border rounded-2 p-3">
        <div className="d-flex justify-content-between align-items-center mb-2">
          <h4 className="small fw-semibold mb-0">Fee Breakdown — {feeRow.billingPeriodLabel}</h4>
          <StatusBadge status={feeRow.status} />
        </div>
        {(feeRow.items || []).map((it, idx) => (
          <div key={idx} className="d-flex justify-content-between py-1 border-bottom small">
            <span className="text-muted">{it.label}</span>
            <span className="fw-semibold ta-tabular">{formatINR(it.amount, 2)}</span>
          </div>
        ))}
      </div>

      <div>
        <h4 className="small fw-semibold mb-2">Payment Transactions &amp; Receipts</h4>
        {!feeRow.payments?.length ? (
          <div className="border rounded-2 p-4 text-center text-muted small">
            No payments recorded yet for this billing period.
          </div>
        ) : (
          <div className="ta-table-wrap">
            <table className="table ta-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Mode / Ref</th>
                  <th className="text-end">Amount</th>
                  <th>Status</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {feeRow.payments.map((p) => (
                  <tr key={p.id}>
                    <td className="text-nowrap">{formatDate(p.paymentDate)}</td>
                    <td>
                      <div>{String(p.paymentMode).replace('_', ' ')}</div>
                      <div className="text-muted" style={{ fontSize: '0.72rem' }}>{p.transactionRef}</div>
                    </td>
                    <td className="text-end fw-semibold ta-tabular text-nowrap">
                      {formatINR(p.amount, 2)}
                    </td>
                    <td>
                      <StatusBadge status={p.status} />
                      {p.reversalReason && (
                        <div className="text-muted" style={{ fontSize: '0.7rem' }}>
                          {p.reversalReason}
                        </div>
                      )}
                    </td>
                    <td className="text-end text-nowrap">
                      <div className="d-inline-flex gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            onPreviewReceipt?.(p);
                            onClose();
                          }}
                          className="btn btn-sm btn-ta-outline py-1 px-2"
                          style={{ fontSize: '0.75rem' }}
                        >
                          Receipt
                        </button>
                        {p.status === 'ACTIVE' && onReversePayment && (
                          <button
                            type="button"
                            onClick={() => onReversePayment(feeRow.id, p.id)}
                            className="btn btn-sm btn-ta-outline text-danger py-1 px-2"
                            style={{ fontSize: '0.75rem' }}
                          >
                            Reverse
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Modal>
  );
}
