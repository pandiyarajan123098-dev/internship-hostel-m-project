import React from "react";

export function MiniRing({ percent = 0, color = "#16A34A", size = 28 }) {
  const r = (size - 6) / 2;
  const c = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(100, Number(percent) || 0));
  const dash = (clamped / 100) * c;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" className="shrink-0">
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

export default function KpiCard({
  label,
  hint,
  value,
  meta,
  metaTone = "default",
  badge = null,
}) {
  const metaColor = {
    positive: "text-hf-success",
    warning: "text-hf-warning",
    danger: "text-hf-danger",
    default: "text-hf-secondary",
  }[metaTone];

  return (
    <div className="hf-card p-5 h-full flex flex-col justify-between min-w-0">
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="min-w-0">
          <div className="text-[13px] font-medium text-hf-secondary truncate">{label}</div>
          {hint && <div className="text-[11px] text-hf-muted mt-0.5">{hint}</div>}
        </div>
        {badge}
      </div>
      <div className="text-[28px] font-bold leading-tight tracking-tight text-hf-text tabular-nums my-1">
        {value}
      </div>
      <div className={`text-[12px] font-medium ${metaColor}`}>{meta}</div>
    </div>
  );
}
