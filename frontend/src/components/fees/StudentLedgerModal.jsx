import React from "react";
import Modal from "../common/Modal.jsx";
import StatusBadge from "../common/StatusBadge.jsx";
import { formatDate, formatINR } from "../../utils/format.js";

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
        <button type="button" onClick={onClose} className="hf-btn-secondary">
          Close
        </button>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-hf-bg border border-hf-border rounded-card p-3.5">
          <div className="text-[12px] text-hf-secondary">Total Assigned</div>
          <div className="text-[20px] font-bold text-hf-text tabular-nums mt-0.5">
            {formatINR(feeRow.totalAmount, 2)}
          </div>
        </div>
        <div className="bg-hf-bg border border-hf-border rounded-card p-3.5">
          <div className="text-[12px] text-hf-secondary">Total Paid</div>
          <div className="text-[20px] font-bold text-hf-success tabular-nums mt-0.5">
            {formatINR(feeRow.paidAmount, 2)}
          </div>
        </div>
        <div className="bg-hf-bg border border-hf-border rounded-card p-3.5">
          <div className="text-[12px] text-hf-secondary">Remaining Balance</div>
          <div className="text-[20px] font-bold text-hf-danger tabular-nums mt-0.5">
            {formatINR(feeRow.balanceAmount, 2)}
          </div>
        </div>
      </div>

      {/* Fee Breakdown */}
      <div className="hf-card p-4">
        <div className="flex items-center justify-between mb-2.5">
          <h4 className="text-[14px] font-semibold text-hf-text">
            Fee Breakdown — {feeRow.billingPeriodLabel}
          </h4>
          <StatusBadge status={feeRow.status} />
        </div>
        <div className="divide-y divide-slate-100 text-[13px]">
          {(feeRow.items || []).map((it, idx) => (
            <div key={idx} className="flex justify-between py-2">
              <span className="text-hf-secondary">{it.label}</span>
              <span className="font-semibold text-hf-text tabular-nums">
                {formatINR(it.amount, 2)}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Payment Transactions */}
      <div>
        <h4 className="text-[14px] font-semibold text-hf-text mb-2">
          Payment Transactions &amp; Receipts
        </h4>
        {!feeRow.payments?.length ? (
          <div className="hf-card p-6 text-center text-[13px] text-hf-secondary">
            No payments recorded yet for this billing period.
          </div>
        ) : (
          <div className="hf-card overflow-x-auto">
            <table className="w-full border-collapse min-w-[540px]">
              <thead>
                <tr>
                  <th className="hf-table-th">Date</th>
                  <th className="hf-table-th">Mode / Ref</th>
                  <th className="hf-table-th text-right">Amount</th>
                  <th className="hf-table-th">Status</th>
                  <th className="hf-table-th">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {feeRow.payments.map((p) => (
                  <tr key={p.id}>
                    <td className="hf-table-td">{formatDate(p.paymentDate)}</td>
                    <td className="hf-table-td">
                      <div>{String(p.paymentMode).replace("_", " ")}</div>
                      <div className="text-[11.5px] text-hf-muted">{p.transactionRef}</div>
                    </td>
                    <td className="hf-table-td text-right font-semibold tabular-nums">
                      {formatINR(p.amount, 2)}
                    </td>
                    <td className="hf-table-td">
                      <StatusBadge status={p.status} />
                      {p.reversalReason && (
                        <div className="text-[11px] text-hf-muted mt-0.5">{p.reversalReason}</div>
                      )}
                    </td>
                    <td className="hf-table-td">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            onPreviewReceipt?.(p);
                            onClose();
                          }}
                          className="h-7 px-2.5 rounded-[6px] border border-hf-border bg-white text-[12px] font-semibold hover:border-hf-primary"
                        >
                          Receipt
                        </button>
                        {p.status === "ACTIVE" && onReversePayment && (
                          <button
                            type="button"
                            onClick={() => onReversePayment(feeRow.id, p.id)}
                            className="h-7 px-2.5 rounded-[6px] border border-hf-border bg-white text-[12px] font-semibold text-hf-danger hover:bg-hf-dangerBg"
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
