import React from 'react';
import { formatINR } from '../../utils/feeFormat';

const COLORS = ['#465FFF', '#1662e8', '#6b8bff', '#9CB9FF', '#cbd5e1', '#101828', '#667085'];

export default function ExpenseCategoryCard({ categories = [], totalExpenses = 0, onManage }) {
  return (
    <section className="ta-card h-100" aria-label="Expense Summary by Category">
      <div className="d-flex align-items-start justify-content-between gap-2 mb-3">
        <div>
          <h2 className="h6 fw-semibold text-dark mb-1">Expense Summary by Category</h2>
          <p className="text-muted small mb-0 ta-tabular">
            Total active expenses: {formatINR(totalExpenses)}
          </p>
        </div>
        {onManage && (
          <button type="button" onClick={onManage} className="btn btn-sm btn-ta-outline hf-no-print">
            Manage
          </button>
        )}
      </div>

      <div className="d-flex flex-column gap-3">
        {categories.length === 0 ? (
          <div className="text-center text-muted small py-4">No active expenses recorded.</div>
        ) : (
          categories.map((c, idx) => {
            const color = COLORS[idx % COLORS.length];
            return (
              <div key={c.category}>
                <div className="d-flex justify-content-between align-items-center small mb-1 gap-2">
                  <span className="d-inline-flex align-items-center gap-2 text-dark fw-medium text-truncate">
                    <span className="rounded-circle flex-shrink-0" style={{ width: 8, height: 8, background: color }} />
                    {c.category}
                  </span>
                  <span className="d-inline-flex align-items-center gap-2 ta-tabular flex-shrink-0">
                    <span className="fw-semibold text-dark">{formatINR(c.amount)}</span>
                    <span className="text-muted text-end" style={{ width: 32, fontSize: '0.74rem' }}>
                      {c.percentage}%
                    </span>
                  </span>
                </div>
                <div className="hf-progress-track">
                  <div
                    className="hf-progress-fill"
                    style={{ width: `${Math.min(100, c.percentage)}%`, backgroundColor: color }}
                  />
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
