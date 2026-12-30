import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { BarChart3 } from 'lucide-react';
import SectionCard from '../../shared/SectionCard';

const DEFAULT_EXPENSES = [
  { month: 'Jul', amount: 62000 },
  { month: 'Aug', amount: 74000 },
  { month: 'Sep', amount: 102000 },
  { month: 'Oct', amount: 90000 },
  { month: 'Nov', amount: 108000 },
  { month: 'Dec', amount: 136000 },
];

export default function MonthlyExpensesCard({
  data = DEFAULT_EXPENSES,
  onViewDetails,
}) {
  return (
    <SectionCard
      title="Monthly Expenses"
      icon={BarChart3}
      iconBg="#EFF6FF"
      iconColor="#2563EB"
      actionLabel="View Details"
      onAction={onViewDetails}
    >
      <div style={{ width: '100%', height: 190 }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
          >
            <defs>
              <linearGradient id="hmsExpenseGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2563EB" stopOpacity={0.22} />
                <stop offset="95%" stopColor="#2563EB" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#E2E8F0"
            />
            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#64748B', fontSize: 12 }}
              dy={6}
            />
            <YAxis
              domain={[0, 150000]}
              ticks={[0, 50000, 100000, 150000]}
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#64748B', fontSize: 12 }}
              tickFormatter={(val) => `${val / 1000}k`}
            />
            <Tooltip
              formatter={(value) => [`₹${Number(value).toLocaleString('en-IN')}`, 'Expense']}
              contentStyle={{
                borderRadius: 10,
                border: '1px solid #E2E8F0',
                boxShadow: '0 4px 12px rgba(23, 37, 84, 0.08)',
                fontSize: 12,
              }}
            />
            <Area
              type="monotone"
              dataKey="amount"
              stroke="#2563EB"
              strokeWidth={2.5}
              fill="url(#hmsExpenseGradient)"
              dot={{ r: 4, fill: '#2563EB', strokeWidth: 2, stroke: '#FFFFFF' }}
              activeDot={{ r: 6, fill: '#2563EB' }}
              isAnimationActive
              animationDuration={650}
              animationEasing="ease-out"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </SectionCard>
  );
}
