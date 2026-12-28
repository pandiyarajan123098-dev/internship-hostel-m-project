import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatINR, formatINRCompact } from "../../utils/format.js";

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const row = payload[0]?.payload || {};
  return (
    <div className="bg-hf-text text-white rounded-ctrl px-3 py-2.5 text-[12px] shadow-lg space-y-1">
      <div className="font-bold">{row.fullLabel || label}</div>
      <div className="flex justify-between gap-4">
        <span className="text-[#60A5FA]">● Income</span>
        <span className="font-semibold tabular-nums">{formatINR(row.income)}</span>
      </div>
      <div className="flex justify-between gap-4">
        <span className="text-hf-chartSecondary">● Expenses</span>
        <span className="font-semibold tabular-nums">{formatINR(row.expenses)}</span>
      </div>
      <div className="border-t border-white/20 pt-1 flex justify-between gap-4">
        <span>Net</span>
        <span className="font-bold tabular-nums">{formatINR(row.net)}</span>
      </div>
    </div>
  );
}

export default function IncomeExpenseChart({
  series = [],
  mode = "monthly",
  onModeChange,
  totalRevenue = 0,
  totalExpenses = 0,
  yoy = null,
}) {
  return (
    <div className="hf-card p-5 flex flex-col">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
        <div>
          <h2 className="text-[16px] font-semibold text-hf-text">Income vs. Expense Summary</h2>
          <p className="text-[12.5px] text-hf-secondary mt-0.5">
            {mode === "weekly"
              ? "Daily collection vs expense breakdown"
              : mode === "yearly"
              ? "12-month yearly financial comparison"
              : "Monthly revenue collected vs recorded expenses"}
          </p>
        </div>

        {/* Weekly / Monthly / Yearly segmented switch matching Reference Screenshot 1 */}
        <div className="inline-flex bg-hf-bg border border-hf-border rounded-ctrl p-0.5 no-print">
          {["weekly", "monthly", "yearly"].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => onModeChange(m)}
              className={`px-3 py-1.5 rounded-[6px] text-[12.5px] capitalize transition-colors ${
                mode === m
                  ? "bg-white text-hf-text font-semibold shadow-sm"
                  : "text-hf-secondary font-medium hover:text-hf-text"
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* Inline Legend matching Reference Screenshot 1 */}
      <div className="flex flex-wrap items-center gap-5 text-[12.5px] text-hf-secondary mb-3">
        <span className="inline-flex items-center gap-2 font-medium">
          <span className="w-2.5 h-2.5 rounded-[3px] bg-hf-primary" />
          Income ({formatINRCompact(totalRevenue)})
        </span>
        <span className="inline-flex items-center gap-2 font-medium">
          <span className="w-2.5 h-2.5 rounded-[3px] bg-hf-chartSecondary" />
          Expenses ({formatINRCompact(totalExpenses)})
        </span>
        <span className="ml-auto font-bold text-hf-text tabular-nums">
          Net: {formatINR(totalRevenue - totalExpenses)}
        </span>
      </div>

      <div className="w-full h-[260px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={series} margin={{ top: 8, right: 8, left: 0, bottom: 4 }} barGap={4}>
            <CartesianGrid stroke="#E2E8F0" strokeDasharray="4 4" vertical={false} />
            <XAxis
              dataKey="label"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#64748B", fontSize: 12 }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => formatINRCompact(v)}
              tick={{ fill: "#94A3B8", fontSize: 11 }}
              width={64}
            />
            <Tooltip content={<ChartTooltip />} cursor={{ fill: "#F1F5F9" }} />
            <Bar dataKey="income" name="Income" fill="#1A73E8" radius={[5, 5, 0, 0]} maxBarSize={18} />
            <Bar dataKey="expenses" name="Expenses" fill="#BFDBFE" radius={[5, 5, 0, 0]} maxBarSize={18} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {yoy && (
        <div className="mt-3 rounded-[10px] bg-[#EFF6FF] border border-[#BFDBFE] px-3.5 py-2.5 text-[12.5px] text-hf-navy">
          <strong>Year-over-Year ({yoy.previousYear} → 2026):</strong> Previous Year Revenue{" "}
          {formatINR(yoy.previousCollected)} · Expenses {formatINR(yoy.previousExpenses)} · Growth:{" "}
          <strong>
            {yoy.growthPct >= 0 ? "+" : ""}
            {yoy.growthPct}%
          </strong>
        </div>
      )}
    </div>
  );
}
