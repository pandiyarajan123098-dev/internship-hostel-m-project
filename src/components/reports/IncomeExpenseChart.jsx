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

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const row = payload[0]?.payload || {};
  return (
    <div className="bg-dark text-white rounded-3 px-3 py-2 shadow" style={{ fontSize: '0.75rem' }}>
      <div className="fw-bold mb-1">{row.fullLabel || label}</div>
      <div className="d-flex justify-content-between gap-3">
        <span style={{ color: '#60A5FA' }}>● Income</span>
        <span className="fw-semibold hf-tabular">{formatINR(row.income)}</span>
      </div>
      <div className="d-flex justify-content-between gap-3">
        <span style={{ color: '#BFDBFE' }}>● Expenses</span>
        <span className="fw-semibold hf-tabular">{formatINR(row.expenses)}</span>
      </div>
      <div className="d-flex justify-content-between gap-3 border-top border-secondary mt-1 pt-1">
        <span>Net</span>
        <span className="fw-bold hf-tabular">{formatINR(row.net)}</span>
      </div>
    </div>
  );
}

export default function IncomeExpenseChart({
  series = [],
  mode = 'monthly',
  onModeChange,
  totalRevenue = 0,
  totalExpenses = 0,
  yoy = null,
}) {
  return (
    <div className="ta-card p-4 h-100 d-flex flex-column">
      <div className="d-flex flex-wrap align-items-start justify-content-between gap-2 mb-3">
        <div>
          <h2 className="h6 fw-semibold text-dark mb-1">Income vs. Expense Summary</h2>
          <p className="text-muted small mb-0">
            {mode === 'weekly'
              ? 'Daily collection vs expense breakdown'
              : mode === 'yearly'
              ? '12-month yearly financial comparison'
              : 'Monthly revenue collected vs recorded expenses'}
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

      <div className="d-flex flex-wrap align-items-center gap-4 text-muted small mb-2">
        <span className="d-inline-flex align-items-center gap-2 fw-medium">
          <span className="rounded-1" style={{ width: 10, height: 10, background: '#1662E8' }} />
          Income ({formatINRCompact(totalRevenue)})
        </span>
        <span className="d-inline-flex align-items-center gap-2 fw-medium">
          <span className="rounded-1" style={{ width: 10, height: 10, background: '#BFDBFE' }} />
          Expenses ({formatINRCompact(totalExpenses)})
        </span>
        <span className="ms-auto fw-bold text-dark hf-tabular">
          Net: {formatINR(totalRevenue - totalExpenses)}
        </span>
      </div>

      <div style={{ width: '100%', height: 255 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={series} margin={{ top: 8, right: 8, left: 0, bottom: 4 }} barGap={4}>
            <CartesianGrid stroke="#E2E8F0" strokeDasharray="4 4" vertical={false} />
            <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: '#667085', fontSize: 12 }} />
            <YAxis axisLine={false} tickLine={false} tickFormatter={(v) => formatINRCompact(v)} tick={{ fill: '#98A2B3', fontSize: 11 }} width={64} />
            <Tooltip content={<ChartTooltip />} cursor={{ fill: '#F2F4F7' }} />
            <Bar dataKey="income" name="Income" fill="#1662E8" radius={[5, 5, 0, 0]} maxBarSize={18} />
            <Bar dataKey="expenses" name="Expenses" fill="#BFDBFE" radius={[5, 5, 0, 0]} maxBarSize={18} />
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
    </div>
  );
}
