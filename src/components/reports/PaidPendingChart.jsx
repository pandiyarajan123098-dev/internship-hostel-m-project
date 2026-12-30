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

export default function PaidPendingChart({ data = [] }) {
  return (
    <section className="ta-card h-100" aria-label="Paid vs. Pending Breakdown">
      <div className="mb-3">
        <h2 className="h6 fw-semibold text-dark mb-1">Paid vs. Pending Breakdown</h2>
        <p className="text-muted small mb-0">
          Actual collected revenue compared against outstanding balance buckets.
        </p>
      </div>
      <div style={{ width: '100%', height: '220px' }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 4 }}>
            <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#F2F4F7" />
            <XAxis
              dataKey="label"
              tick={{ fill: '#667085', fontSize: 12, fontWeight: 500 }}
              axisLine={false}
              tickLine={false}
              dy={6}
            />
            <YAxis
              tick={{ fill: '#667085', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              width={62}
              tickFormatter={(val) => formatINRCompact(val)}
            />
            <Tooltip
              cursor={{ fill: 'rgba(70, 95, 255, 0.05)' }}
              contentStyle={{
                backgroundColor: '#101828',
                border: 'none',
                borderRadius: '0px',
                color: '#FFFFFF',
                fontSize: '12px',
                padding: '10px 14px',
              }}
              itemStyle={{ color: '#FFFFFF' }}
              labelStyle={{ color: '#9CB9FF', fontWeight: 600, marginBottom: '4px' }}
              formatter={(value) => [formatINR(value), 'Amount']}
            />
            <Bar dataKey="amount" radius={[6, 6, 0, 0]} maxBarSize={42}>
              {data.map((entry) => (
                <Cell key={entry.label} fill={entry.fill} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
