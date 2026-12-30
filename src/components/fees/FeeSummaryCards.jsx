import React from 'react';
import { CreditCard, Zap } from 'lucide-react';
import ProgressRing from './ProgressRing';
import { formatINR } from '../../utils/feeFormat';

/**
 * Matches pandi-fmsg's SummaryCard.jsx + QuickActions.jsx visual layout verbatim:
 *   - Left col-xl-8: 4 .ta-card KPI boxes with 7px colored dot + bold ta-tabular value + unit
 *   - Right col-xl-4: 2 .ta-blue-action-card gradient buttons with .ta-blue-action-icon
 */
export default function FeeSummaryCards({
  summary,
  onOpenGenerate,
  onOpenRecordPayment,
  onOpenStructures,
}) {
  const s = summary || {
    totalStudents: 0,
    totalAssigned: 0,
    totalCollected: 0,
    totalPending: 0,
    partiallyPaidAmount: 0,
    fullyPaidStudents: 0,
    partiallyPaidStudents: 0,
    unpaidStudents: 0,
    overdueStudents: 0,
    completionPercentage: 0,
    collectionPercentage: 0,
  };

  const metrics = [
    {
      id: 'expected',
      label: 'Total Expected',
      dotColor: '#1662e8',
      value: formatINR(s.totalAssigned),
      unit: `${s.totalStudents.toLocaleString('en-IN')} students`,
    },
    {
      id: 'collected',
      label: 'Collected',
      dotColor: '#16a34a',
      value: formatINR(s.totalCollected),
      unit: `${s.collectionPercentage.toFixed(1)}%`,
    },
    {
      id: 'partial',
      label: 'Partially Paid',
      dotColor: '#f59e0b',
      value: formatINR(s.partiallyPaidAmount),
      unit: `${s.partiallyPaidStudents} students`,
    },
    {
      id: 'pending',
      label: 'Pending',
      dotColor: '#dc2626',
      value: formatINR(s.totalPending),
      unit: `${s.overdueStudents} overdue`,
    },
  ];

  return (
    <div className="d-flex flex-column gap-4">
      {/* ROW 1: Exact mirror of FoodManagement SummaryCard (8) + QuickActions (4) */}
      <div className="row g-4 align-items-stretch">
        <div className="col-12 col-xl-8">
          <section className="row g-3 h-100" aria-label="Fee Management Summary">
            {metrics.map((m) => (
              <div key={m.id} className="col-12 col-sm-6 col-md-3">
                <div className="ta-card h-100 d-flex flex-column justify-content-center p-3">
                  <div
                    className="d-flex align-items-center gap-2 text-muted mb-2"
                    style={{ fontSize: '0.78rem', fontWeight: 500 }}
                  >
                    <span
                      style={{
                        width: '7px',
                        height: '7px',
                        borderRadius: '9999px',
                        backgroundColor: m.dotColor,
                        display: 'inline-block',
                        flexShrink: 0,
                      }}
                    />
                    <span className="text-truncate">{m.label}</span>
                  </div>
                  <div className="d-flex flex-column gap-0">
                    <span
                      className="fs-4 fw-bold text-dark ta-tabular text-nowrap hf-kpi-num"
                      style={{ letterSpacing: '-0.02em', lineHeight: 1.25 }}
                    >
                      {m.value}
                    </span>
                    <span className="text-muted mt-1" style={{ fontSize: '0.74rem' }}>
                      {m.unit}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </section>
        </div>

        <div className="col-12 col-xl-4 hf-no-print">
          <section className="row g-3 h-100" aria-label="Fee Quick Actions">
            <div className="col-12 col-sm-6">
              <button type="button" onClick={onOpenGenerate} className="ta-blue-action-card w-100 h-100">
                <span className="ta-blue-action-icon">
                  <Zap size={16} strokeWidth={2.2} />
                </span>
                <span className="fw-semibold" style={{ fontSize: '0.86rem' }}>
                  Generate fee charge
                </span>
              </button>
            </div>
            <div className="col-12 col-sm-6">
              <button type="button" onClick={onOpenRecordPayment} className="ta-blue-action-card w-100 h-100">
                <span className="ta-blue-action-icon">
                  <CreditCard size={16} strokeWidth={2.2} />
                </span>
                <span className="fw-semibold" style={{ fontSize: '0.86rem' }}>
                  Record payment
                </span>
              </button>
            </div>
          </section>
        </div>
      </div>

      {/* ROW 2: Student Payment Completion Ring (7) + Money Collection Progress (5) */}
      <div className="row g-4 align-items-stretch">
        <div className="col-12 col-xl-8">
          <section className="ta-card h-100" aria-label="Student Payment Completion">
            <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-2 mb-3">
              <div>
                <h2 className="h6 fw-semibold text-dark mb-1">Student Payment Completion</h2>
                <p className="text-muted small mb-0">
                  Fully paid student count divided by total applicable students.
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenStructures}
                className="btn btn-sm btn-ta-outline text-nowrap hf-no-print hf-btn-touch align-self-start align-self-sm-auto"
              >
                Configure Fees
              </button>
            </div>

            <div className="d-flex flex-wrap align-items-center gap-4 hf-ring-layout">
              <ProgressRing percent={s.completionPercentage} label="Fully Paid" size={140} />
              <div className="row g-3 flex-grow-1 hf-ring-stats" style={{ minWidth: 220 }}>
                <div className="col-6">
                  <div className="d-flex align-items-center gap-2 text-muted small">
                    <span className="rounded-circle" style={{ width: 8, height: 8, background: '#16a34a' }} />
                    Fully Paid
                  </div>
                  <div className="fs-4 fw-bold text-dark ta-tabular ps-3 mt-1">
                    {s.fullyPaidStudents.toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="col-6">
                  <div className="d-flex align-items-center gap-2 text-muted small">
                    <span className="rounded-circle" style={{ width: 8, height: 8, background: '#f59e0b' }} />
                    Partially Paid
                  </div>
                  <div className="fs-4 fw-bold text-dark ta-tabular ps-3 mt-1">
                    {s.partiallyPaidStudents.toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="col-6">
                  <div className="d-flex align-items-center gap-2 text-muted small">
                    <span className="rounded-circle" style={{ width: 8, height: 8, background: '#1662e8' }} />
                    Unpaid Students
                  </div>
                  <div className="fs-4 fw-bold text-dark ta-tabular ps-3 mt-1">
                    {s.unpaidStudents.toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="col-6">
                  <div className="d-flex align-items-center gap-2 text-muted small">
                    <span className="rounded-circle" style={{ width: 8, height: 8, background: '#dc2626' }} />
                    Overdue Students
                  </div>
                  <div className="fs-4 fw-bold text-danger ta-tabular ps-3 mt-1">
                    {s.overdueStudents.toLocaleString('en-IN')}
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>

        <div className="col-12 col-xl-4">
          <section className="ta-card h-100 d-flex flex-column justify-content-between" aria-label="Money Collection Progress">
            <div>
              <div className="d-flex align-items-start justify-content-between gap-2 mb-3">
                <div>
                  <h2 className="h6 fw-semibold text-dark mb-1">Money Collection Progress</h2>
                  <p className="text-muted small mb-0">Collected amount vs assigned total.</p>
                </div>
                <span className="ta-pill ta-pill-success ta-tabular">
                  {s.collectionPercentage.toFixed(1)}%
                </span>
              </div>

              <div className="d-flex align-items-end justify-content-between mt-3">
                <div>
                  <div className="text-muted" style={{ fontSize: '0.74rem' }}>Collected</div>
                  <div className="fs-5 fw-bold text-success ta-tabular">
                    {formatINR(s.totalCollected)}
                  </div>
                </div>
                <div className="text-end">
                  <div className="text-muted" style={{ fontSize: '0.74rem' }}>Assigned</div>
                  <div className="fw-bold text-dark ta-tabular">
                    {formatINR(s.totalAssigned)}
                  </div>
                </div>
              </div>

              <div className="hf-progress-track hf-progress-track-lg mt-3">
                <div
                  className="hf-progress-fill"
                  style={{ width: `${Math.min(100, s.collectionPercentage)}%`, backgroundColor: '#16a34a' }}
                />
              </div>
            </div>

            <div className="row g-2 mt-4">
              <div className="col-6">
                <div className="border bg-light rounded-2 px-3 py-2">
                  <div className="text-muted" style={{ fontSize: '0.72rem' }}>Total Students</div>
                  <div className="fw-bold text-dark ta-tabular">
                    {s.totalStudents.toLocaleString('en-IN')}
                  </div>
                </div>
              </div>
              <div className="col-6">
                <div className="border bg-light rounded-2 px-3 py-2">
                  <div className="text-muted" style={{ fontSize: '0.72rem' }}>Pending Amount</div>
                  <div className="fw-bold text-danger ta-tabular">
                    {formatINR(s.totalPending)}
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
