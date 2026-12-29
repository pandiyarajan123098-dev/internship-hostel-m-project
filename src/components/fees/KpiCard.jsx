import React from 'react';

export function MiniRing({ percent = 0, color = '#16A34A', size = 28 }) {
  const r = (size - 6) / 2;
  const c = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(100, Number(percent) || 0));
  const dash = (clamped / 100) * c;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" className="flex-shrink-0">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#E2E8F0" strokeWidth="3.5" />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeDasharray={`${dash} ${c}`}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
    </svg>
  );
}

export default function KpiCard({ label, hint, value, meta, metaTone = 'default', badge = null }) {
  const toneClass = {
    positive: 'text-success',
    warning: 'text-warning',
    danger: 'text-danger',
    default: 'text-muted',
  }[metaTone];

  return (
    <div className="ta-card p-3 h-100 d-flex flex-column justify-content-between">
      <div className="d-flex align-items-start justify-content-between gap-2 mb-2">
        <div className="min-w-0">
          <div className="small fw-medium text-muted text-truncate">{label}</div>
          {hint && (
            <div className="text-muted" style={{ fontSize: '0.7rem' }}>
              {hint}
            </div>
          )}
        </div>
        {badge}
      </div>
      <div className="hf-kpi-value hf-tabular my-1">{value}</div>
      <div className={`small fw-medium ${toneClass}`} style={{ fontSize: '0.75rem' }}>
        {meta}
      </div>
    </div>
  );
}
