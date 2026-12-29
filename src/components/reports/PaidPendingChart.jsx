import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatINR, formatINRCompact } from '../../utils/feeFormat';

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className="bg-dark text-white rounded-3 px-3 py-2 shadow" style={{ fontSize: '0.75rem' }}>
      <div className="fw-semibold">{item.label}</div>
      <div className="hf-tabular">{formatINR(item.amount)}</div>
    </div>
  );
}

export default function PaidPendingChart({ data = [] }) {
  return (
    <div className="ta-card p-4 h-100">
      <h2 className="h6 fw-semibold text-dark mb-1">Paid vs. Pending Breakdown</h2>
      <p className="text-muted small mb-3">
        Actual collected amount compared against remaining due buckets
      </p>
      <div style={{ width: '100%', height: 220 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 4 }}>
            <CartesianGrid stroke="#E2E8F0" strokeDasharray="4 4" vertical={false} />
            <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: '#667085', fontSize: 12 }} />
            <YAxis axisLine={false} tickLine={false} tickFormatter={(v) => formatINRCompact(v)} tick={{ fill: '#98A2B3', fontSize: 11 }} width={64} />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: '#F2F4F7' }} />
            <Bar dataKey="amount" radius={[6, 6, 0, 0]} maxBarSize={42}>
              {data.map((entry) => (
                <Cell key={entry.label} fill={entry.fill} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
