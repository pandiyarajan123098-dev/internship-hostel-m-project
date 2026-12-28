import React, { useState } from "react";
import Modal from "../common/Modal.jsx";
import { previewOrGenerateFees } from "../../services/feeService.js";
import { formatINR } from "../../utils/format.js";

export default function GenerateFeesModal({ open, onClose, hostels = [], years = [], onNotify }) {
  const [periodCode, setPeriodCode] = useState("2027-01");
  const [dueDate, setDueDate] = useState("2027-01-10");
  const [scope, setScope] = useState("ALL");
  const [hostelId, setHostelId] = useState(hostels[0]?.id || "");
  const [year, setYear] = useState(years[0] || "1st Year");
  const [preview, setPreview] = useState(null);
  const [busy, setBusy] = useState(false);

  const periodLabel = (() => {
    const [y, m] = periodCode.split("-");
    const d = new Date(Number(y), Number(m) - 1, 1);
    return Number.isNaN(d.getTime())
      ? periodCode
      : d.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
  })();

  const handlePreview = async () => {
    setBusy(true);
    try {
      const res = await previewOrGenerateFees({
        periodCode,
        periodLabel,
        dueDate,
        scope,
        hostelId,
        year,
        dryRun: true,
      });
      setPreview(res);
    } finally {
      setBusy(false);
    }
  };

  const handleConfirm = async () => {
    setBusy(true);
    try {
      const res = await previewOrGenerateFees({
        periodCode,
        periodLabel,
        dueDate,
        scope,
        hostelId,
        year,
        dryRun: false,
      });
      onNotify?.(res.message);
      setPreview(null);
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Generate Student Fee Charges"
      subtitle="Preview summary and prevent duplicate charges for the same billing period"
      footer={
        <>
          <button type="button" onClick={onClose} className="hf-btn-secondary">
            Cancel
          </button>
          <button type="button" onClick={handlePreview} disabled={busy} className="hf-btn-secondary">
            Preview Summary
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={busy || !preview || preview.toGenerate === 0}
            className="hf-btn-primary"
          >
            Confirm &amp; Generate
          </button>
        </>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="flex flex-col gap-1.5 text-[12.5px] font-semibold text-hf-secondary">
          Billing Month
          <input
            type="month"
            value={periodCode}
            onChange={(e) => {
              setPeriodCode(e.target.value);
              setPreview(null);
            }}
            className="hf-input"
          />
        </label>
        <label className="flex flex-col gap-1.5 text-[12.5px] font-semibold text-hf-secondary">
          Due Date
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="hf-input"
          />
        </label>
        <label className="flex flex-col gap-1.5 text-[12.5px] font-semibold text-hf-secondary sm:col-span-2">
          Target Scope
          <select
            value={scope}
            onChange={(e) => {
              setScope(e.target.value);
              setPreview(null);
            }}
            className="hf-input"
          >
            <option value="ALL">Entire Active Hostel (All 1,050 Students)</option>
            <option value="HOSTEL">Specific Hostel Block</option>
            <option value="YEAR">Specific Academic Year</option>
          </select>
        </label>

        {scope === "HOSTEL" && (
          <label className="flex flex-col gap-1.5 text-[12.5px] font-semibold text-hf-secondary sm:col-span-2">
            Hostel Block
            <select value={hostelId} onChange={(e) => setHostelId(e.target.value)} className="hf-input">
              {hostels.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name}
                </option>
              ))}
            </select>
          </label>
        )}

        {scope === "YEAR" && (
          <label className="flex flex-col gap-1.5 text-[12.5px] font-semibold text-hf-secondary sm:col-span-2">
            Academic Year
            <select value={year} onChange={(e) => setYear(e.target.value)} className="hf-input">
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      {preview && (
        <div
          className={`rounded-[10px] border p-3.5 text-[13px] leading-relaxed ${
            preview.toGenerate > 0
              ? "bg-[#EFF6FF] border-[#BFDBFE] text-hf-navy"
              : "bg-hf-warningBg border-amber-300 text-amber-900"
          }`}
        >
          <div className="font-bold mb-1">Confirmation Summary — {preview.periodLabel}</div>
          <div>
            Eligible: <strong>{preview.targetCount.toLocaleString("en-IN")}</strong> · Already
            Generated (Skipped): <strong>{preview.alreadyGenerated.toLocaleString("en-IN")}</strong>{" "}
            · New Charges: <strong>{preview.toGenerate.toLocaleString("en-IN")}</strong>
          </div>
          {preview.toGenerate > 0 && (
            <div className="mt-0.5">
              Estimated Batch Total: <strong>{formatINR(preview.estimatedTotal)}</strong>
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}
