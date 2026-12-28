import React from "react";
import { Download, Printer, ReceiptText } from "lucide-react";
import StatusBadge from "../common/StatusBadge.jsx";
import { formatDate, formatINR } from "../../utils/format.js";

function VerificationMatrix({ code = "HF" }) {
  let seed = 0;
  for (let i = 0; i < code.length; i++) seed = (seed * 31 + code.charCodeAt(i)) % 99991;
  const cells = [];
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      const on = r === 0 || r === 4 || c === 0 || c === 4 ? (r + c) % 2 === 0 || r === c : seed % 3 !== 0;
      if (on) cells.push(<rect key={`${r}-${c}`} x={c * 6} y={r * 6} width="5" height="5" rx="0.8" fill="#0F172A" />);
    }
  }
  return (
    <svg width="30" height="30" viewBox="0 0 30 30" aria-label="Receipt verification code">
      {cells}
    </svg>
  );
}

export default function ReceiptPreviewPanel({ receipt }) {
  const handlePrint = () => window.print();
  const handlePdfNotice = () => {
    // When Team Leader connects FastAPI PDF endpoint, trigger download of ENDPOINTS.receiptPdf(receipt.id)
    window.print();
  };

  return (
    <aside className="bg-[#F0F5FD] border border-[#DBEAFE] rounded-card p-4">
      <h3 className="text-[15px] font-bold text-hf-text mb-3">Printable Payment Receipt</h3>

      <div className="bg-white border border-hf-border rounded-[10px] p-4 shadow-card">
        {!receipt ? (
          <div className="py-10 px-2 text-center text-[13px] text-hf-secondary">
            Select a receipt icon or record a payment to preview an official HostelFlow receipt.
          </div>
        ) : (
          <>
            <div className="flex items-center gap-2.5 pb-3 mb-3 border-b border-dashed border-hf-border">
              <div className="w-9 h-9 rounded-ctrl bg-[#E8F0FE] text-hf-primary flex items-center justify-center shrink-0">
                <ReceiptText size={18} />
              </div>
              <div className="min-w-0">
                <div className="text-[12.5px] font-bold text-hf-text truncate">
                  RECEIPT #{receipt.receiptNumber}
                </div>
                <div className="text-[11.5px] text-hf-muted">HostelFlow Official Fee Receipt</div>
              </div>
            </div>

            <div className="space-y-1.5 text-[12.5px]">
              <div className="flex justify-between gap-2">
                <span className="text-hf-secondary">Student Name:</span>
                <span className="font-semibold text-hf-text text-right">{receipt.studentName}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-hf-secondary">Student ID:</span>
                <span className="font-semibold text-hf-text">{receipt.studentCode}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-hf-secondary">Room:</span>
                <span className="font-semibold text-hf-text">{receipt.roomNumber}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-hf-secondary">Period:</span>
                <span className="font-semibold text-hf-text">{receipt.billingPeriod}</span>
              </div>
            </div>

            <div className="my-2.5 border-t border-dashed border-hf-border" />

            <div className="space-y-1.5 text-[12.5px]">
              {(receipt.items || []).map((it, idx) => (
                <div key={idx} className="flex justify-between gap-2">
                  <span className="text-hf-secondary">{it.label}</span>
                  <span className="font-medium text-hf-text tabular-nums">{formatINR(it.amount, 2)}</span>
                </div>
              ))}
            </div>

            <div className="my-2.5 border-t border-dashed border-hf-border" />

            <div className="space-y-1.5 text-[12.5px]">
              <div className="flex justify-between gap-2">
                <span className="text-hf-secondary">Previously Paid:</span>
                <span className="font-semibold tabular-nums">{formatINR(receipt.previouslyPaid, 2)}</span>
              </div>
              <div className="flex justify-between gap-2 text-[13.5px] font-bold">
                <span className="text-hf-text">Total Paid Now:</span>
                <span className="text-hf-success tabular-nums">{formatINR(receipt.amount, 2)}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-hf-secondary">Remaining Balance:</span>
                <span
                  className={`font-semibold tabular-nums ${
                    receipt.remainingBalance > 0 ? "text-hf-danger" : "text-hf-success"
                  }`}
                >
                  {formatINR(receipt.remainingBalance, 2)}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-hf-secondary">Method:</span>
                <span className="font-semibold">{String(receipt.paymentMode).replace("_", " ")}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-hf-secondary">Ref No:</span>
                <span className="font-semibold truncate max-w-[150px]">{receipt.transactionRef}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-hf-secondary">Payment Date:</span>
                <span className="font-semibold">{formatDate(receipt.paymentDate)}</span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 mt-3 border-t border-slate-100">
              <div>
                <div className="text-[11px] text-hf-muted mb-0.5">Status</div>
                <StatusBadge status={receipt.status} />
              </div>
              <VerificationMatrix code={receipt.receiptNumber} />
            </div>
          </>
        )}
      </div>

      <div className="mt-3 space-y-2 no-print">
        <button
          type="button"
          disabled={!receipt}
          onClick={handlePrint}
          className="hf-btn-primary w-full"
        >
          <Printer size={16} />
          Print Receipt
        </button>
        <button
          type="button"
          disabled={!receipt}
          onClick={handlePdfNotice}
          className="hf-btn-secondary w-full"
        >
          <Download size={16} />
          Download PDF
        </button>
      </div>
    </aside>
  );
}
