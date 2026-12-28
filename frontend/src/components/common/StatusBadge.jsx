import React from "react";

const STATUS_MAP = {
  PAID: { label: "Paid", className: "bg-hf-successBg text-hf-success" },
  ACTIVE: { label: "Completed", className: "bg-hf-successBg text-hf-success" },
  PARTIALLY_PAID: { label: "Partially Paid", className: "bg-hf-warningBg text-hf-warning" },
  PENDING: { label: "Pending", className: "bg-hf-dangerBg text-hf-danger" },
  OVERDUE: { label: "Overdue", className: "bg-hf-dangerBg text-hf-danger" },
  REVERSED: { label: "Reversed", className: "bg-hf-dangerBg text-hf-danger" },
  RESTRICTED: { label: "Restricted", className: "bg-hf-dangerBg text-hf-danger" },
};

export default function StatusBadge({ status }) {
  const key = String(status || "").toUpperCase();
  const cfg = STATUS_MAP[key] || {
    label: status || "-",
    className: "bg-slate-100 text-hf-secondary",
  };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-[12px] font-semibold whitespace-nowrap ${cfg.className}`}
    >
      {cfg.label}
    </span>
  );
}
