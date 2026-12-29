import React from 'react';
import { Download, Printer, ReceiptText } from 'lucide-react';
import StatusBadge from './StatusBadge';
import { formatDate, formatINR } from '../../utils/feeFormat';

function VerificationMatrix({ code = 'HF' }) {
  let seed = 0;
  for (let i = 0; i < code.length; i += 1) seed = (seed * 31 + code.charCodeAt(i)) % 99991;
  const cells = [];
  for (let r = 0; r < 5; r += 1) {
    for (let c = 0; c < 5; c += 1) {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      const on = r === 0 || r === 4 || c === 0 || c === 4 ? (r + c) % 2 === 0 || r === c : seed % 3 !== 0;
      if (on) cells.push(<rect key={`${r}-${c}`} x={c * 6} y={r * 6} width="5" height="5" rx="0.8" fill="#101828" />);
    }
  }
  return (
    <svg width="30" height="30" viewBox="0 0 30 30" aria-label="Verification code">
      {cells}
    </svg>
  );
}

export default function ReceiptPreviewPanel({ receipt }) {
  const handlePrint = () => window.print();

  return (
    <aside className="hf-receipt-panel">
      <h3 className="fw-bold text-dark mb-3" style={{ fontSize: '0.95rem' }}>
        Printable Payment Receipt
      </h3>
      <div className="hf-receipt-sheet">
        {!receipt ? (
          <div className="text-center text-muted small py-5 px-2">
            Select a receipt icon or record a payment to preview an official receipt.
          </div>
        ) : (
          <>
            <div className="d-flex align-items-center gap-2 pb-2 mb-2 border-bottom">
              <div
                className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                style={{ width: 34, height: 34, background: '#ECF3FF', color: '#1662E8' }}
              >
                <ReceiptText size={17} />
              </div>
              <div className="min-w-0">
                <div className="fw-bold text-dark small text-truncate">
                  RECEIPT #{receipt.receiptNumber}
                </div>
                <div className="text-muted" style={{ fontSize: '0.7rem' }}>
                  HostelFlow Official Fee Receipt
                </div>
              </div>
            </div>

            <div className="hf-receipt-row"><span>Student Name:</span><span>{receipt.studentName}</span></div>
            <div className="hf-receipt-row"><span>Student ID:</span><span>{receipt.studentCode}</span></div>
            <div className="hf-receipt-row"><span>Room:</span><span>{receipt.roomNumber}</span></div>
            <div className="hf-receipt-row"><span>Period:</span><span>{receipt.billingPeriod}</span></div>

            <div className="hf-receipt-divider" />
            {(receipt.items || []).map((it, idx) => (
              <div key={idx} className="hf-receipt-row">
                <span>{it.label}</span>
                <span className="hf-tabular">{formatINR(it.amount, 2)}</span>
              </div>
            ))}

            <div className="hf-receipt-divider" />
            <div className="hf-receipt-row">
              <span>Previously Paid:</span>
              <span className="hf-tabular">{formatINR(receipt.previouslyPaid, 2)}</span>
            </div>
            <div className="hf-receipt-row">
              <span className="fw-bold text-dark">Paid Now:</span>
              <span className="hf-tabular fw-bold text-success">{formatINR(receipt.amount, 2)}</span>
            </div>
            <div className="hf-receipt-row">
              <span>Remaining Balance:</span>
              <span className={`hf-tabular fw-bold ${receipt.remainingBalance > 0 ? 'text-danger' : 'text-success'}`}>
                {formatINR(receipt.remainingBalance, 2)}
              </span>
            </div>
            <div className="hf-receipt-row">
              <span>Method:</span>
              <span>{String(receipt.paymentMode).replace('_', ' ')}</span>
            </div>
            <div className="hf-receipt-row">
              <span>Ref No:</span>
              <span className="text-truncate" style={{ maxWidth: 150 }}>{receipt.transactionRef}</span>
            </div>
            <div className="hf-receipt-row">
              <span>Payment Date:</span>
              <span>{formatDate(receipt.paymentDate)}</span>
            </div>

            <div className="d-flex align-items-center justify-content-between pt-2 mt-2 border-top">
              <div>
                <div className="text-muted" style={{ fontSize: '0.68rem' }}>Status</div>
                <StatusBadge status={receipt.status} />
              </div>
              <VerificationMatrix code={receipt.receiptNumber} />
            </div>
          </>
        )}
      </div>

      <div className="d-grid gap-2 mt-3 hf-no-print">
        <button
          type="button"
          disabled={!receipt}
          onClick={handlePrint}
          className="btn btn-ta-primary d-inline-flex align-items-center justify-content-center gap-2 py-2"
        >
          <Printer size={15} />
          Print Receipt
        </button>
        <button
          type="button"
          disabled={!receipt}
          onClick={handlePrint}
          className="btn btn-ta-outline d-inline-flex align-items-center justify-content-center gap-2 py-2"
        >
          <Download size={15} />
          Download PDF
        </button>
      </div>
    </aside>
  );
}
