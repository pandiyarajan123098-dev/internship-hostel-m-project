import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { IndianRupee } from 'lucide-react';
import SectionCard from '../../shared/SectionCard';

export default function FeeOverviewCard({
  collected = 144000,
  pending = 56000,
  percentage = 72,
  onViewDetails,
}) {
  const chartData = [
    { name: 'Collected', value: collected, color: '#2563EB' },
    { name: 'Pending', value: pending, color: '#E2E8F0' },
  ];

  const formatINR = (amount) =>
    `₹${Number(amount).toLocaleString('en-IN')}`;

  return (
    <SectionCard
      title="Fee Overview"
      icon={IndianRupee}
      iconBg="#2563EB"
      iconColor="#FFFFFF"
      actionLabel="View Details"
      onAction={onViewDetails}
    >
      <div className="admin-fee-body">
        <div className="admin-donut-wrap">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                dataKey="value"
                cx="50%"
                cy="50%"
                innerRadius={54}
                outerRadius={76}
                startAngle={90}
                endAngle={-270}
                stroke="none"
                cornerRadius={4}
                isAnimationActive
                animationDuration={650}
                animationEasing="ease-out"
              >
                {chartData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value) => [formatINR(value), 'Amount']}
                contentStyle={{
                  borderRadius: 10,
                  border: '1px solid #E2E8F0',
                  boxShadow: '0 4px 12px rgba(23, 37, 84, 0.08)',
                  fontSize: 12,
                }}
              />
            </PieChart>
          </ResponsiveContainer>

          <div className="admin-donut-center">
            <span className="admin-donut-pct">{percentage}%</span>
            <span className="admin-donut-sub">Collected</span>
          </div>
        </div>

        <div className="admin-fee-legend">
          <div className="admin-fee-legend-row">
            <span className="admin-fee-legend-label">
              <span className="admin-dot" style={{ backgroundColor: '#2563EB' }} />
              Collected
            </span>
            <span className="admin-fee-legend-val">{formatINR(collected)}</span>
          </div>

          <div className="admin-fee-legend-row">
            <span className="admin-fee-legend-label">
              <span className="admin-dot" style={{ backgroundColor: '#CBD5E1' }} />
              Pending
            </span>
            <span className="admin-fee-legend-val">{formatINR(pending)}</span>
          </div>
        </div>
      </div>
    </SectionCard>
  );
}
