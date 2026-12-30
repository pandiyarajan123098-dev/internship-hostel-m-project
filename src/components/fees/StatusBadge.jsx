import React from 'react';

// Reuses pandi-fmsg's native TailAdmin .ta-pill status badges verbatim
const STATUS_MAP = {
  PAID: { label: 'Paid', cls: 'ta-pill-success' },
  ACTIVE: { label: 'Completed', cls: 'ta-pill-success' },
  PARTIALLY_PAID: { label: 'Partially Paid', cls: 'ta-pill-warning' },
  PENDING: { label: 'Pending', cls: 'ta-pill-danger' },
  OVERDUE: { label: 'Overdue', cls: 'ta-pill-danger' },
  REVERSED: { label: 'Reversed', cls: 'ta-pill-danger' },
  RESTRICTED: { label: 'Restricted', cls: 'ta-pill-danger' },
};

export default function StatusBadge({ status }) {
  const key = String(status || '').toUpperCase();
  const cfg = STATUS_MAP[key] || { label: status || '-', cls: 'ta-pill-neutral' };
  return <span className={`ta-pill ${cfg.cls} text-nowrap`}>{cfg.label}</span>;
}
