import React from 'react';
import { CreditCard, Zap } from 'lucide-react';
import KpiCard, { MiniRing } from './KpiCard';
import ProgressRing from './ProgressRing';
import { formatINR } from '../../utils/feeFormat';

export default function FeeDashboardStats({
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

  return (
    <div className="d-flex flex-column gap-4">
      {/* Row 1: 4 KPI Cards + 2 Blue Action Tiles */}
      <div className="row g-3 align-items-stretch">
        <div className="col-12 col-sm-6 col-xl">
          <KpiCard
            label="Total Expected"
            hint="Total Fees Assigned"
            value={formatINR(s.totalAssigned)}
            meta={`${s.totalStudents.toLocaleString('en-IN')} students`}
            badge={<MiniRing percent={100} color="#1662E8" />}
          />
        </div>
        <div className="col-12 col-sm-6 col-xl">
          <KpiCard
            label="Collected"
            hint="Actual Payments Received"
            value={formatINR(s.totalCollected)}
            meta={`${s.collectionPercentage.toFixed(1)}% of assigned`}
            metaTone="positive"
            badge={<MiniRing percent={s.collectionPercentage} color="#16A34A" />}
          />
        </div>
        <div className="col-12 col-sm-6 col-xl">
          <KpiCard
            label="Partially Paid"
            hint="Remaining Due Balance"
            value={formatINR(s.partiallyPaidAmount)}
            meta={`${s.partiallyPaidStudents} students`}
            metaTone="warning"
            badge={
              <MiniRing
                percent={s.totalStudents ? (s.partiallyPaidStudents / s.totalStudents) * 100 : 0}
                color="#D97706"
              />
            }
          />
        </div>
        <div className="col-12 col-sm-6 col-xl">
          <KpiCard
            label="Pending"
            hint="Total Outstanding Amount"
            value={formatINR(s.totalPending)}
            meta={`${s.overdueStudents} overdue`}
            metaTone="danger"
            badge={
              <MiniRing
                percent={s.totalStudents ? (s.overdueStudents / s.totalStudents) * 100 : 0}
                color="#DC2626"
              />
            }
          />
        </div>
        <div className="col-12 col-xl-auto hf-no-print" style={{ minWidth: '240px' }}>
          <div className="row g-2 h-100">
            <div className="col-6">
              <button type="button" onClick={onOpenGenerate} className="hf-action-tile">
                <Zap size={21} />
                <span>
                  Generate Fee
                  <br />
                  Charge
                </span>
              </button>
            </div>
            <div className="col-6">
              <button type="button" onClick={onOpenRecordPayment} className="hf-action-tile">
                <CreditCard size={21} />
                <span>
                  Record
                  <br />
                  Payment
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: Dual Progress Visualizations (Count % vs Money %) */}
      <div className="row g-3 align-items-stretch">
        <div className="col-12 col-xl-7">
          <div className="ta-card p-4 h-100">
            <div className="d-flex flex-wrap align-items-start justify-content-between gap-2 mb-3">
              <div>
                <h2 className="h6 fw-semibold text-dark mb-1">Student Payment Completion</h2>
                <p className="text-muted small mb-0">
                  Fully Paid Students ÷ Total Applicable Students (count metric)
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenStructures}
                className="btn btn-sm btn-ta-outline hf-no-print"
              >
                Configure Fees
              </button>
            </div>

            <div className="d-flex flex-wrap align-items-center gap-4">
              <ProgressRing percent={s.completionPercentage} label="Fully Paid" />
              <div className="row g-3 flex-grow-1">
                <div className="col-6">
                  <div className="d-flex align-items-center gap-2 small text-muted fw-medium">
                    <span className="rounded-circle" style={{ width: 9, height: 9, background: '#16A34A' }} />
                    Fully Paid
                  </div>
                  <div className="fs-4 fw-bold text-dark hf-tabular ps-3 mt-1">
                    {s.fullyPaidStudents.toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="col-6">
                  <div className="d-flex align-items-center gap-2 small text-muted fw-medium">
                    <span className="rounded-circle" style={{ width: 9, height: 9, background: '#D97706' }} />
                    Partially Paid
                  </div>
                  <div className="fs-4 fw-bold text-dark hf-tabular ps-3 mt-1">
                    {s.partiallyPaidStudents.toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="col-6">
                  <div className="d-flex align-items-center gap-2 small text-muted fw-medium">
                    <span className="rounded-circle" style={{ width: 9, height: 9, background: '#1662E8' }} />
                    Unpaid Students
                  </div>
                  <div className="fs-4 fw-bold text-dark hf-tabular ps-3 mt-1">
                    {s.unpaidStudents.toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="col-6">
                  <div className="d-flex align-items-center gap-2 small text-muted fw-medium">
                    <span className="rounded-circle" style={{ width: 9, height: 9, background: '#DC2626' }} />
                    Overdue Students
                  </div>
                  <div className="fs-4 fw-bold text-danger hf-tabular ps-3 mt-1">
                    {s.overdueStudents.toLocaleString('en-IN')}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-xl-5">
          <div className="ta-card p-4 h-100 d-flex flex-column justify-content-between">
            <div>
              <div className="d-flex align-items-start justify-content-between gap-2 mb-3">
                <div>
                  <h2 className="h6 fw-semibold text-dark mb-1">Money Collection Progress</h2>
                  <p className="text-muted small mb-0">
                    Collected Amount ÷ Total Assigned (currency metric)
                  </p>
                </div>
                <span className="hf-badge hf-badge-paid hf-tabular">
                  {s.collectionPercentage.toFixed(1)}%
                </span>
              </div>

              <div className="d-flex align-items-end justify-content-between mt-2">
                <div>
                  <div className="text-muted" style={{ fontSize: '0.75rem' }}>Collected</div>
                  <div className="fs-4 fw-bold text-success hf-tabular">
                    {formatINR(s.totalCollected)}
                  </div>
                </div>
                <div className="text-end">
                  <div className="text-muted" style={{ fontSize: '0.75rem' }}>Total Assigned</div>
                  <div className="fs-5 fw-bold text-dark hf-tabular">
                    {formatINR(s.totalAssigned)}
                  </div>
                </div>
              </div>

              <div className="hf-progress-track lg mt-3">
                <div
                  className="hf-progress-fill"
                  style={{ width: `${Math.min(100, s.collectionPercentage)}%`, background: '#16A34A' }}
                />
              </div>
            </div>

            <div className="row g-2 mt-3">
              <div className="col-6">
                <div className="rounded-3 border bg-light px-3 py-2">
                  <div className="text-muted" style={{ fontSize: '0.72rem' }}>Total Students</div>
                  <div className="fw-bold fs-6 text-dark hf-tabular">
                    {s.totalStudents.toLocaleString('en-IN')}
                  </div>
                </div>
              </div>
              <div className="col-6">
                <div className="rounded-3 border bg-light px-3 py-2">
                  <div className="text-muted" style={{ fontSize: '0.72rem' }}>Total Pending</div>
                  <div className="fw-bold fs-6 text-danger hf-tabular">
                    {formatINR(s.totalPending)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
