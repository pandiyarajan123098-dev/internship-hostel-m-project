import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatINR, formatINRCompact } from '../../utils/feeFormat';

/**
 * Styled identically to pandi-fmsg's FoodChart.jsx:
 *   - .ta-card container, h6 fw-semibold title, text-muted small subtitle
 *   - dashed #F2F4F7 horizontal gridlines
 *   - #465FFF primary bars & #9CB9FF secondary bars, radius [6, 6, 0, 0]
 *   - sharp #101828 dark tooltip with #9CB9FF label
 */
export default function IncomeExpenseChart({
  series = [],
  mode = 'monthly',
  onModeChange,
  totalRevenue = 0,
  totalExpenses = 0,
  yoy = null,
}) {
  return (
    <section className="ta-card h-100 d-flex flex-column justify-content-between" aria-label="Income vs. Expense Summary">
      <div className="d-flex flex-wrap align-items-start justify-content-between gap-2 mb-3">
        <div>
          <h2 className="h6 fw-semibold text-dark mb-1">Income vs. Expense Summary</h2>
          <p className="text-muted small mb-0">
            {mode === 'weekly'
              ? 'Daily collections and expenses.'
              : mode === 'yearly'
              ? 'Full 12-month collection vs expense comparison.'
              : 'Monthly hostel collections vs recorded expenses.'}
          </p>
        </div>
        <div className="hf-segmented hf-no-print">
          {['weekly', 'monthly', 'yearly'].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => onModeChange(m)}
              className={`text-capitalize ${mode === m ? 'active' : ''}`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <div className="d-flex flex-wrap align-items-center gap-4 small text-muted mb-2">
        <span className="d-inline-flex align-items-center gap-2">
          <span className="rounded-1" style={{ width: 9, height: 9, background: '#465FFF' }} />
          Income ({formatINRCompact(totalRevenue)})
        </span>
        <span className="d-inline-flex align-items-center gap-2">
          <span className="rounded-1" style={{ width: 9, height: 9, background: '#9CB9FF' }} />
          Expenses ({formatINRCompact(totalExpenses)})
        </span>
        <span className="ms-auto fw-semibold text-dark ta-tabular">
          Net: {formatINR(totalRevenue - totalExpenses)}
        </span>
      </div>

      <div className="hf-chart-wrap" style={{ width: '100%', height: '260px' }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={series} margin={{ top: 10, right: 6, left: -6, bottom: 4 }} barGap={4}>
            <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#F2F4F7" />
            <XAxis
              dataKey="label"
              interval="preserveStartEnd"
              minTickGap={8}
              tick={{ fill: '#667085', fontSize: 11, fontWeight: 500 }}
              axisLine={false}
              tickLine={false}
              dy={8}
            />
            <YAxis
              tick={{ fill: '#667085', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              width={56}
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
              formatter={(value, name) => [formatINR(value), name]}
            />
            <Bar dataKey="income" name="Income" fill="#465FFF" radius={[6, 6, 0, 0]} maxBarSize={20} />
            <Bar dataKey="expenses" name="Expenses" fill="#9CB9FF" radius={[6, 6, 0, 0]} maxBarSize={20} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {yoy && (
        <div className="hf-banner-info mt-3">
          <strong>Year-over-Year ({yoy.previousYear} → 2026):</strong> Previous Year Revenue{' '}
          {formatINR(yoy.previousCollected)} · Expenses {formatINR(yoy.previousExpenses)} · Growth:{' '}
          <strong>
            {yoy.growthPct >= 0 ? '+' : ''}
            {yoy.growthPct}%
          </strong>
        </div>
      )}
    </section>
  );
}
