import React from "react";
import { formatINR } from "../../utils/format.js";

const BAR_COLORS = ["#1A73E8", "#3B82F6", "#60A5FA", "#93C5FD", "#BFDBFE", "#0D3B8E", "#64748B"];

export default function ExpenseCategoryCard({ categories = [], totalExpenses = 0, onManage }) {
  return (
    <div className="hf-card p-5 flex flex-col justify-between">
      <div>
        <div className="flex items-start justify-between gap-2 mb-4">
          <div>
            <h2 className="text-[16px] font-semibold text-hf-text">Expense Summary by Category</h2>
            <p className="text-[12.5px] text-hf-secondary mt-0.5 tabular-nums">
              Total active expenses: {formatINR(totalExpenses)}
            </p>
          </div>
          {onManage && (
            <button
              type="button"
              onClick={onManage}
              className="hf-btn-secondary !h-8 !px-3 !text-[12px] no-print"
            >
              Manage
            </button>
          )}
        </div>

        <div className="space-y-4">
          {categories.length === 0 ? (
            <div className="py-8 text-center text-[13px] text-hf-secondary">
              No active expenses recorded.
            </div>
          ) : (
            categories.map((c, idx) => {
              const color = BAR_COLORS[idx % BAR_COLORS.length];
              return (
                <div key={c.category}>
                  <div className="flex items-center justify-between text-[13px] mb-1.5 gap-2">
                    <span className="flex items-center gap-2 font-medium text-hf-text truncate">
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: color }} />
                      {c.category}
                    </span>
                    <span className="flex items-center gap-2.5 tabular-nums shrink-0">
                      <span className="font-semibold text-hf-text">{formatINR(c.amount)}</span>
                      <span className="text-[12px] text-hf-secondary w-8 text-right">
                        {c.percentage}%
                      </span>
                    </span>
                  </div>
                  <div className="h-[7px] rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${Math.min(100, c.percentage)}%`, backgroundColor: color }}
                    />
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
