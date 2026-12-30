import React, { useEffect, useState } from 'react';
import Modal from './Modal';
import { recordPayment } from '../../services/feeService';
import { formatINR, generateIdempotencyKey } from '../../utils/feeFormat';

export default function RecordPaymentModal({ open, onClose, feeRow, onSuccess }) {
  const [amount, setAmount] = useState('');
  const [paymentDate, setPaymentDate] = useState('2026-12-28');
  const [paymentMode, setPaymentMode] = useState('UPI');
  const [transactionRef, setTransactionRef] = useState('');
  const [notes, setNotes] = useState('');
  const [idempotencyKey, setIdempotencyKey] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open && feeRow) {
      setAmount(Number(feeRow.balanceAmount).toFixed(2));
      setPaymentDate('2026-12-28');
      setPaymentMode('UPI');
      setTransactionRef('');
      setNotes('');
      setError('');
      setIdempotencyKey(generateIdempotencyKey());
    }
  }, [open, feeRow]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!feeRow) return;
    const numAmt = Number(amount);
    if (!Number.isFinite(numAmt) || numAmt <= 0) {
      setError('Payment amount must be greater than zero.');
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
          <button type="button" onClick={onClose} className="btn btn-ta-outline">
            Cancel
          </button>
          <button
            type="submit"
            form="hfRecordPayForm"
            disabled={submitting || !feeRow}
            className="btn btn-ta-primary"
          >
            {submitting ? 'Saving…' : 'Save Payment & Issue Receipt'}
          </button>
        </>
      }
    >
      {!feeRow ? (
        <div className="hf-banner-warning">
          Click <strong>Record Payment</strong> on any pending or partially paid student row in the ledger.
        </div>
      ) : (
        <form id="hfRecordPayForm" onSubmit={handleSubmit} className="d-flex flex-column gap-3">
          <div className="hf-banner-info d-flex flex-wrap justify-content-between gap-2">
            <span>Total Fee: <strong>{formatINR(feeRow.totalAmount, 2)}</strong></span>
            <span>Previously Paid: <strong>{formatINR(feeRow.paidAmount, 2)}</strong></span>
            <span>Remaining: <strong className="text-danger">{formatINR(feeRow.balanceAmount, 2)}</strong></span>
          </div>

          <div className="row g-3">
            <div className="col-sm-6">
              <label className="form-label small fw-semibold text-muted">Student</label>
              <input className="form-control bg-light" readOnly value={`${feeRow.studentId} — ${feeRow.studentName}`} />
            </div>
            <div className="col-sm-6">
              <label className="form-label small fw-semibold text-muted">Billing Period</label>
              <input className="form-control bg-light" readOnly value={feeRow.billingPeriodLabel} />
            </div>
            <div className="col-sm-6">
              <label className="form-label small fw-semibold text-muted">Payment Amount (₹)</label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                max={feeRow.balanceAmount}
                required
                className="form-control hf-tabular"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
            <div className="col-sm-6">
              <label className="form-label small fw-semibold text-muted">Payment Date</label>
              <input
                type="date"
                required
                className="form-control"
                value={paymentDate}
                onChange={(e) => setPaymentDate(e.target.value)}
              />
            </div>
            <div className="col-sm-6">
              <label className="form-label small fw-semibold text-muted">Payment Mode</label>
              <select
                className="form-select"
                value={paymentMode}
                onChange={(e) => setPaymentMode(e.target.value)}
              >
                <option value="UPI">UPI</option>
                <option value="BANK_TRANSFER">Bank Transfer</option>
                <option value="CARD">Card</option>
                <option value="CASH">Cash</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
            <div className="col-sm-6">
              <label className="form-label small fw-semibold text-muted">Transaction / Ref No.</label>
              <input
                type="text"
                className="form-control"
                placeholder="UTR / UPI Ref (optional for Cash)"
                value={transactionRef}
                onChange={(e) => setTransactionRef(e.target.value)}
              />
            </div>
            <div className="col-12">
              <label className="form-label small fw-semibold text-muted">Notes</label>
              <input
                type="text"
                className="form-control"
                placeholder="Optional note…"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          </div>

          {error && <div className="hf-banner-danger fw-medium">{error}</div>}
        </form>
      )}
    </Modal>
  );
}
