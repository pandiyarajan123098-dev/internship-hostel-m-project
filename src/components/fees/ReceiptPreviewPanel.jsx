import React from 'react';
import { Download, Printer, ReceiptText } from 'lucide-react';
import StatusBadge from './StatusBadge';
import { formatDate, formatINR } from '../../utils/feeFormat';

export default function ReceiptPreviewPanel({ receipt }) {
  const handlePrint = () => window.print();

  return (
    <section className="ta-card h-100" aria-label="Printable Payment Receipt">
      <div className="d-flex align-items-center justify-content-between mb-3">
        <div>
          <h2 className="h6 fw-semibold text-dark mb-0">Payment Receipt</h2>
          <p className="text-muted small mb-0">Printable transaction summary</p>
        </div>
        <span
          className="d-inline-flex align-items-center justify-content-center rounded-2"
          style={{ width: 34, height: 34, background: '#ecf3ff', color: '#1662e8' }}
        >
          <ReceiptText size={17} />
        </span>
      </div>

      {!receipt ? (
        <div className="border bg-light rounded-2 text-center text-muted small py-5 px-3">
          Select a receipt icon or record a payment to preview an official receipt.
        </div>
      ) : (
        <div className="border rounded-2 p-3 bg-white">
          <div className="pb-2 mb-2 border-bottom">
            <div className="fw-bold text-dark small">RECEIPT #{receipt.receiptNumber}</div>
            <div className="text-muted" style={{ fontSize: '0.72rem' }}>
              CodeSpark · HostelFlow Official Fee Receipt
            </div>
          </div>

          <div className="hf-receipt-row"><span>Student Name</span><span>{receipt.studentName}</span></div>
          <div className="hf-receipt-row"><span>Student ID</span><span>{receipt.studentCode}</span></div>
          <div className="hf-receipt-row"><span>Room</span><span>{receipt.roomNumber}</span></div>
          <div className="hf-receipt-row"><span>Billing Period</span><span>{receipt.billingPeriod}</span></div>

          <div className="hf-receipt-divider" />
          {(receipt.items || []).map((it, idx) => (
            <div key={idx} className="hf-receipt-row">
              <span>{it.label}</span>
              <span className="ta-tabular">{formatINR(it.amount, 2)}</span>
            </div>
          ))}

          <div className="hf-receipt-divider" />
          <div className="hf-receipt-row">
            <span>Previously Paid</span>
            <span className="ta-tabular">{formatINR(receipt.previouslyPaid, 2)}</span>
          </div>
          <div className="hf-receipt-row">
            <span className="fw-bold text-dark">Paid Now</span>
            <span className="ta-tabular fw-bold text-success">{formatINR(receipt.amount, 2)}</span>
          </div>
          <div className="hf-receipt-row">
            <span>Remaining Balance</span>
            <span className={`ta-tabular fw-bold ${receipt.remainingBalance > 0 ? 'text-danger' : 'text-success'}`}>
              {formatINR(receipt.remainingBalance, 2)}
            </span>
          </div>
          <div className="hf-receipt-row">
            <span>Mode / Ref</span>
            <span>{String(receipt.paymentMode).replace('_', ' ')} · {receipt.transactionRef}</span>
          </div>
          <div className="hf-receipt-row">
            <span>Payment Date</span>
            <span>{formatDate(receipt.paymentDate)}</span>
          </div>
          <div className="d-flex justify-content-between align-items-center pt-2 mt-2 border-top">
            <span className="text-muted small">Status</span>
            <StatusBadge status={receipt.status} />
          </div>
        </div>
      )}

      <div className="d-flex flex-column flex-sm-row gap-2 mt-3 hf-no-print">
        <button
          type="button"
          disabled={!receipt}
          onClick={handlePrint}
          className="btn btn-sm btn-ta-primary flex-fill d-inline-flex align-items-center justify-content-center gap-2 py-2 hf-btn-touch"
        >
          <Printer size={14} />
          Print Receipt
        </button>
        <button
          type="button"
          disabled={!receipt}
          onClick={handlePrint}
          className="btn btn-sm btn-ta-outline flex-fill d-inline-flex align-items-center justify-content-center gap-2 py-2 hf-btn-touch"
        >
          <Download size={14} />
          Download PDF
        </button>
      </div>
    </section>
  );
}
