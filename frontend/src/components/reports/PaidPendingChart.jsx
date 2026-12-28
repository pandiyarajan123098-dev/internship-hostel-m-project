import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatINR, formatINRCompact } from "../../utils/format.js";

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className="bg-hf-text text-white rounded-ctrl px-3 py-2 text-[12px] shadow-lg">
      <div className="font-semibold">{item.label}</div>
      <div className="tabular-nums mt-0.5">{formatINR(item.amount)}</div>
    </div>
  );
}

export default function PaidPendingChart({ data = [] }) {
  return (
    <div className="hf-card p-5">
      <div className="mb-3">
        <h2 className="text-[16px] font-semibold text-hf-text">Paid vs. Pending Breakdown</h2>
        <p className="text-[12.5px] text-hf-secondary mt-0.5">
          Actual collected amount compared against remaining due buckets
        </p>
      </div>
      <div className="w-full h-[220px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 4 }}>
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
            <Tooltip content={<CustomTooltip />} cursor={{ fill: "#F1F5F9" }} />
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
