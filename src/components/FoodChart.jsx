import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';

export default function FoodChart({ data }) {
  const todayIdx = (new Date().getDay() + 6) % 7;

  return (
    <section className="ta-card h-100 d-flex flex-column justify-content-between" aria-label="Weekly Food Expenses">
      <div className="mb-4">
        <h2 className="h6 fw-semibold text-dark mb-1">Weekly Food Expenses</h2>
        <p className="text-muted small mb-0">Food spending from Monday to Sunday.</p>
      </div>

      <div style={{ width: '100%', height: '260px' }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 4 }}>
            <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#F2F4F7" />
            <XAxis
              dataKey="day"
              tick={{ fill: '#667085', fontSize: 12, fontWeight: 500 }}
              axisLine={false}
              tickLine={false}
              dy={8}
              tickFormatter={(val) => val.slice(0, 3)}
            />
            <YAxis
              tick={{ fill: '#667085', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              width={56}
              tickFormatter={(val) => `₹${val}`}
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
              formatter={(value) => [`₹${Number(value).toLocaleString('en-IN')}`, 'Food Expense']}
            />
            <Bar dataKey="expense" radius={[6, 6, 0, 0]} barSize={28}>
              {data.map((entry, idx) => (
                <Cell key={entry.day} fill={idx === todayIdx ? '#465FFF' : '#9CB9FF'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
