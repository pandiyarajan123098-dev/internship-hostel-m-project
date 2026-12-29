import React from 'react';

const MAP = {
  PAID: { label: 'Paid', cls: 'hf-badge-paid' },
  ACTIVE: { label: 'Completed', cls: 'hf-badge-paid' },
  PARTIALLY_PAID: { label: 'Partially Paid', cls: 'hf-badge-partial' },
  PENDING: { label: 'Pending', cls: 'hf-badge-danger' },
  OVERDUE: { label: 'Overdue', cls: 'hf-badge-danger' },
  REVERSED: { label: 'Reversed', cls: 'hf-badge-danger' },
  RESTRICTED: { label: 'Restricted', cls: 'hf-badge-danger' },
};

export default function StatusBadge({ status }) {
  const key = String(status || '').toUpperCase();
  const cfg = MAP[key] || { label: status || '-', cls: 'hf-badge-neutral' };
  return <span className={`hf-badge ${cfg.cls}`}>{cfg.label}</span>;
}
