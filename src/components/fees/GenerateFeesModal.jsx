import React, { useState } from 'react';
import Modal from './Modal';
import { previewOrGenerateFees } from '../../services/feeService';
import { formatINR } from '../../utils/feeFormat';

export default function GenerateFeesModal({ open, onClose, hostels = [], years = [], onNotify }) {
  const [periodCode, setPeriodCode] = useState('2027-01');
  const [dueDate, setDueDate] = useState('2027-01-10');
  const [scope, setScope] = useState('ALL');
  const [hostelId, setHostelId] = useState(hostels[0]?.id || '');
  const [year, setYear] = useState(years[0] || '1st Year');
  const [preview, setPreview] = useState(null);
  const [busy, setBusy] = useState(false);

  const periodLabel = (() => {
    const [y, m] = periodCode.split('-');
    const d = new Date(Number(y), Number(m) - 1, 1);
    return Number.isNaN(d.getTime())
      ? periodCode
      : d.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
  })();

  const handlePreview = async () => {
    setBusy(true);
    try {
      setPreview(
        await previewOrGenerateFees({
          periodCode,
          periodLabel,
          dueDate,
          scope,
          hostelId,
          year,
          dryRun: true,
        })
      );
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
      subtitle="Preview confirmation summary and prevent duplicate billing charges"
      footer={
        <>
          <button type="button" onClick={onClose} className="btn btn-ta-outline">
            Cancel
          </button>
          <button type="button" onClick={handlePreview} disabled={busy} className="btn btn-ta-outline">
            Preview Summary
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={busy || !preview || preview.toGenerate === 0}
            className="btn btn-ta-primary"
          >
            Confirm &amp; Generate
          </button>
        </>
      }
    >
      <div className="row g-3">
        <div className="col-sm-6">
          <label className="form-label small fw-semibold text-muted">Billing Month</label>
          <input
            type="month"
            className="form-control"
            value={periodCode}
            onChange={(e) => {
              setPeriodCode(e.target.value);
              setPreview(null);
            }}
          />
        </div>
        <div className="col-sm-6">
          <label className="form-label small fw-semibold text-muted">Due Date</label>
          <input
            type="date"
            className="form-control"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />
        </div>
        <div className="col-12">
          <label className="form-label small fw-semibold text-muted">Target Scope</label>
          <select
            className="form-select"
            value={scope}
            onChange={(e) => {
              setScope(e.target.value);
              setPreview(null);
            }}
          >
            <option value="ALL">Entire Active Hostel (All 1,050 Students)</option>
            <option value="HOSTEL">Specific Hostel Block</option>
            <option value="YEAR">Specific Academic Year</option>
          </select>
        </div>
        {scope === 'HOSTEL' && (
          <div className="col-12">
            <label className="form-label small fw-semibold text-muted">Hostel Block</label>
            <select
              className="form-select"
              value={hostelId}
              onChange={(e) => setHostelId(e.target.value)}
            >
              {hostels.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name}
                </option>
              ))}
            </select>
          </div>
        )}
        {scope === 'YEAR' && (
          <div className="col-12">
            <label className="form-label small fw-semibold text-muted">Academic Year</label>
            <select className="form-select" value={year} onChange={(e) => setYear(e.target.value)}>
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {preview && (
        <div className={preview.toGenerate > 0 ? 'hf-banner-info' : 'hf-banner-warning'}>
          <div className="fw-bold mb-1">Confirmation Summary — {preview.periodLabel}</div>
          <div>
            Eligible: <strong>{preview.targetCount.toLocaleString('en-IN')}</strong> · Skipped
            Duplicates: <strong>{preview.alreadyGenerated.toLocaleString('en-IN')}</strong> · New
            Charges: <strong>{preview.toGenerate.toLocaleString('en-IN')}</strong>
          </div>
          {preview.toGenerate > 0 && (
            <div>Estimated Batch Total: <strong>{formatINR(preview.estimatedTotal)}</strong></div>
          )}
        </div>
      )}
    </Modal>
  );
}
