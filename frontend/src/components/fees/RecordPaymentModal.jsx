import React, { useEffect, useState } from "react";
import Modal from "../common/Modal.jsx";
import { recordPayment } from "../../services/feeService.js";
import { formatINR, generateIdempotencyKey } from "../../utils/format.js";

export default function RecordPaymentModal({ open, onClose, feeRow, onSuccess }) {
  const [amount, setAmount] = useState("");
  const [paymentDate, setPaymentDate] = useState("2026-12-28");
  const [paymentMode, setPaymentMode] = useState("UPI");
  const [transactionRef, setTransactionRef] = useState("");
  const [notes, setNotes] = useState("");
  const [idempotencyKey, setIdempotencyKey] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open && feeRow) {
      setAmount(Number(feeRow.balanceAmount).toFixed(2));
      setPaymentDate("2026-12-28");
      setPaymentMode("UPI");
      setTransactionRef("");
      setNotes("");
      setError("");
      setIdempotencyKey(generateIdempotencyKey());
    }
  }, [open, feeRow]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!feeRow) {
      setError("Select a student row from the ledger first.");
      return;
    }
    const numAmt = Number(amount);
    if (!Number.isFinite(numAmt) || numAmt <= 0) {
      setError("Payment amount must be greater than zero.");
      return;
    }
    if (numAmt > feeRow.balanceAmount + 0.001) {
      setError(`Amount exceeds remaining balance (${formatINR(feeRow.balanceAmount, 2)}).`);
      return;
    }

    setSubmitting(true);
    try {
      const payment = await recordPayment({
        feeId: feeRow.id,
        amount: numAmt,
        paymentDate,
        paymentMode,
        transactionRef,
        notes,
        idempotencyKey,
      });
      onSuccess?.(payment);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Record Payment"
      subtitle="Supports partial, multiple, and full payments with duplicate protection"
      footer={
        <>
          <button type="button" onClick={onClose} className="hf-btn-secondary">
            Cancel
          </button>
          <button
            type="submit"
            form="hfRecordPayForm"
            disabled={submitting || !feeRow}
            className="hf-btn-primary"
          >
            {submitting ? "Saving…" : "Save Payment & Issue Receipt"}
          </button>
        </>
      }
    >
      {!feeRow ? (
        <div className="rounded-[10px] bg-hf-warningBg border border-amber-300 text-amber-900 p-3.5 text-[13px]">
          Click <strong>Record payment</strong> on any pending or partially paid student row in the ledger.
        </div>
      ) : (
        <form id="hfRecordPayForm" onSubmit={handleSubmit} className="space-y-4">
          <div className="rounded-[10px] bg-[#EFF6FF] border border-[#BFDBFE] p-3 text-[13px] text-hf-navy flex flex-wrap justify-between gap-2">
            <span>
              Total Fee: <strong>{formatINR(feeRow.totalAmount, 2)}</strong>
            </span>
            <span>
              Previously Paid: <strong>{formatINR(feeRow.paidAmount, 2)}</strong>
            </span>
            <span>
              Remaining Balance:{" "}
              <strong className="text-hf-danger">{formatINR(feeRow.balanceAmount, 2)}</strong>
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5 text-[12.5px] font-semibold text-hf-secondary">
              Student ID &amp; Name
              <input
                type="text"
                readOnly
                value={`${feeRow.studentId} — ${feeRow.studentName}`}
                className="hf-input bg-hf-bg"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-[12.5px] font-semibold text-hf-secondary">
              Billing Period
              <input
                type="text"
                readOnly
                value={feeRow.billingPeriodLabel}
                className="hf-input bg-hf-bg"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-[12.5px] font-semibold text-hf-secondary">
              Payment Amount (₹)
              <input
                type="number"
                step="0.01"
                min="0.01"
                max={feeRow.balanceAmount}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
                className="hf-input tabular-nums"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-[12.5px] font-semibold text-hf-secondary">
              Payment Date
              <input
                type="date"
                value={paymentDate}
                onChange={(e) => setPaymentDate(e.target.value)}
                required
                className="hf-input"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-[12.5px] font-semibold text-hf-secondary">
              Payment Mode
              <select
                value={paymentMode}
                onChange={(e) => setPaymentMode(e.target.value)}
                className="hf-input"
              >
                <option value="UPI">UPI</option>
                <option value="BANK_TRANSFER">Bank Transfer</option>
                <option value="CARD">Card</option>
                <option value="CASH">Cash</option>
                <option value="OTHER">Other</option>
              </select>
            </label>
            <label className="flex flex-col gap-1.5 text-[12.5px] font-semibold text-hf-secondary">
              Transaction / Reference No.
              <input
                type="text"
                value={transactionRef}
                onChange={(e) => setTransactionRef(e.target.value)}
                placeholder="UTR / UPI Ref (optional for Cash)"
                className="hf-input"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-[12.5px] font-semibold text-hf-secondary sm:col-span-2">
              Notes
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional note…"
                className="hf-input"
              />
            </label>
          </div>

          {error && (
            <div className="rounded-[10px] bg-hf-dangerBg border border-red-300 text-hf-danger p-3 text-[13px] font-medium">
              {error}
            </div>
          )}
        </form>
      )}
    </Modal>
  );
}
