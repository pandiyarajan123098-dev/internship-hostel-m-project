import React from 'react';
import { formatINR } from '../../utils/feeFormat';

const BAR_COLORS = ['#1662E8', '#3B82F6', '#60A5FA', '#93C5FD', '#BFDBFE', '#0D3B8E', '#64748B'];

export default function ExpenseCategoryCard({ categories = [], totalExpenses = 0, onManage }) {
  return (
    <div className="ta-card p-4 h-100">
      <div className="d-flex align-items-start justify-content-between gap-2 mb-3">
        <div>
          <h2 className="h6 fw-semibold text-dark mb-1">Expense Summary by Category</h2>
          <p className="text-muted small mb-0 hf-tabular">
            Total active expenses: {formatINR(totalExpenses)}
          </p>
        </div>
        {onManage && (
          <button
            type="button"
            onClick={onManage}
            className="btn btn-sm btn-ta-outline hf-no-print"
          >
            Manage
          </button>
        )}
      </div>

      <div className="d-flex flex-column gap-3">
        {categories.length === 0 ? (
          <div className="text-center text-muted small py-4">No active expenses recorded.</div>
        ) : (
          categories.map((c, idx) => {
            const color = BAR_COLORS[idx % BAR_COLORS.length];
            return (
              <div key={c.category}>
                <div className="d-flex justify-content-between align-items-center small mb-1 gap-2">
                  <span className="d-inline-flex align-items-center gap-2 fw-medium text-dark text-truncate">
                    <span className="rounded-circle flex-shrink-0" style={{ width: 9, height: 9, background: color }} />
                    {c.category}
                  </span>
                  <span className="d-inline-flex align-items-center gap-2 hf-tabular flex-shrink-0">
                    <span className="fw-semibold text-dark">{formatINR(c.amount)}</span>
                    <span className="text-muted text-end" style={{ width: 32, fontSize: '0.75rem' }}>
                      {c.percentage}%
                    </span>
                  </span>
                </div>
                <div className="hf-progress-track">
                  <div
                    className="hf-progress-fill"
                    style={{ width: `${Math.min(100, c.percentage)}%`, background: color }}
                  />
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
