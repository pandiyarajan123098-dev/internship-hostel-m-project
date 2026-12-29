import React from "react";
import { CreditCard, Zap } from "lucide-react";
import KpiCard, { MiniRing } from "../common/KpiCard.jsx";
import ProgressRing from "../common/ProgressRing.jsx";
import { formatINR } from "../../utils/format.js";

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
    <div className="space-y-5">
      {/* Hero KPI Row matching Reference Screenshot 2 */}
      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-[repeat(4,minmax(0,1fr))_260px] gap-4 items-stretch">
        <KpiCard
          label="Total Expected"
          hint="Total Fees Assigned"
          value={formatINR(s.totalAssigned)}
          meta={`${s.totalStudents.toLocaleString("en-IN")} students`}
          badge={<MiniRing percent={100} color="#1A73E8" />}
        />
        <KpiCard
          label="Collected"
          hint="Actual Payments Received"
          value={formatINR(s.totalCollected)}
          meta={`${s.collectionPercentage.toFixed(1)}% of assigned`}
          metaTone="positive"
          badge={<MiniRing percent={s.collectionPercentage} color="#16A34A" />}
        />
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

        {/* Two Blue Action Tiles matching Reference Screenshot 2 */}
        <div className="grid grid-cols-2 gap-3 h-full md:col-span-2 xl:col-span-1 no-print">
          <button
            type="button"
            onClick={onOpenGenerate}
            className="h-full bg-hf-primary hover:bg-hf-primaryHover text-white rounded-card p-4 flex flex-col items-center justify-center gap-2 text-[13px] font-semibold leading-snug shadow-sm transition-colors"
          >
            <Zap size={22} />
            <span className="text-center">
              Generate Fee
              <br />
              Charge
            </span>
          </button>
          <button
            type="button"
            onClick={onOpenRecordPayment}
            className="h-full bg-hf-primary hover:bg-hf-primaryHover text-white rounded-card p-4 flex flex-col items-center justify-center gap-2 text-[13px] font-semibold leading-snug shadow-sm transition-colors"
          >
            <CreditCard size={22} />
            <span className="text-center">
              Record
              <br />
              Payment
            </span>
          </button>
        </div>
      </section>

      {/* Two Strictly Separated Progress Visualizations */}
      <section className="grid grid-cols-1 xl:grid-cols-[1.3fr_1fr] gap-4 items-stretch">
        {/* Metric 1: Student Payment Completion % (count-based) */}
        <div className="hf-card p-5">
          <div className="flex items-start justify-between gap-3 mb-4">
            <div>
              <h2 className="text-[16px] font-semibold text-hf-text">Student Payment Completion</h2>
              <p className="text-[12.5px] text-hf-secondary mt-0.5">
                Fully Paid Students ÷ Total Applicable Students (count metric)
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenStructures}
              className="hf-btn-secondary !h-[34px] !px-3 !text-[12.5px] no-print"
            >
              Configure Fees
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-7">
            <ProgressRing percent={s.completionPercentage} label="Fully Paid" />
            <div className="grid grid-cols-2 gap-x-8 gap-y-4 flex-1 min-w-[220px]">
              <div>
                <div className="flex items-center gap-2 text-[12.5px] font-medium text-hf-secondary">
                  <span className="w-2.5 h-2.5 rounded-full bg-hf-success" />
                  Fully Paid Students
                </div>
                <div className="text-[22px] font-bold text-hf-text pl-[18px] mt-0.5 tabular-nums">
                  {s.fullyPaidStudents.toLocaleString("en-IN")}
                </div>
              </div>
              <div>
                <div className="flex items-center gap-2 text-[12.5px] font-medium text-hf-secondary">
                  <span className="w-2.5 h-2.5 rounded-full bg-hf-warning" />
                  Partially Paid Students
                </div>
                <div className="text-[22px] font-bold text-hf-text pl-[18px] mt-0.5 tabular-nums">
                  {s.partiallyPaidStudents.toLocaleString("en-IN")}
                </div>
              </div>
              <div>
                <div className="flex items-center gap-2 text-[12.5px] font-medium text-hf-secondary">
                  <span className="w-2.5 h-2.5 rounded-full bg-hf-primary" />
                  Unpaid Students
                </div>
                <div className="text-[22px] font-bold text-hf-text pl-[18px] mt-0.5 tabular-nums">
                  {s.unpaidStudents.toLocaleString("en-IN")}
                </div>
              </div>
              <div>
                <div className="flex items-center gap-2 text-[12.5px] font-medium text-hf-secondary">
                  <span className="w-2.5 h-2.5 rounded-full bg-hf-danger" />
                  Overdue Students
                </div>
                <div className="text-[22px] font-bold text-hf-danger pl-[18px] mt-0.5 tabular-nums">
                  {s.overdueStudents.toLocaleString("en-IN")}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Metric 2: Money Collection Progress (amount-based) */}
        <div className="hf-card p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-2 mb-3">
              <div>
                <h2 className="text-[16px] font-semibold text-hf-text">Money Collection Progress</h2>
                <p className="text-[12.5px] text-hf-secondary mt-0.5">
                  Collected Amount ÷ Total Assigned Amount (currency metric)
                </p>
              </div>
              <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[12px] font-semibold bg-hf-successBg text-hf-success tabular-nums">
                {s.collectionPercentage.toFixed(1)}%
              </span>
            </div>

            <div className="flex items-baseline justify-between mt-3">
              <div>
                <div className="text-[12px] text-hf-secondary">Collected</div>
                <div className="text-[22px] font-bold text-hf-success tabular-nums">
                  {formatINR(s.totalCollected)}
                </div>
              </div>
              <div className="text-right">
                <div className="text-[12px] text-hf-secondary">Total Assigned</div>
                <div className="text-[18px] font-bold text-hf-text tabular-nums">
                  {formatINR(s.totalAssigned)}
                </div>
              </div>
            </div>

            <div className="h-3 rounded-full bg-slate-200 overflow-hidden mt-3">
              <div
                className="h-full rounded-full bg-hf-success transition-all duration-300"
                style={{ width: `${Math.min(100, s.collectionPercentage)}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 mt-4">
            <div className="bg-hf-bg border border-hf-border rounded-ctrl px-3.5 py-2.5">
              <div className="text-[11.5px] text-hf-secondary">Total Students</div>
              <div className="text-[18px] font-bold text-hf-text tabular-nums">
                {s.totalStudents.toLocaleString("en-IN")}
              </div>
            </div>
            <div className="bg-hf-bg border border-hf-border rounded-ctrl px-3.5 py-2.5">
              <div className="text-[11.5px] text-hf-secondary">Total Pending</div>
              <div className="text-[18px] font-bold text-hf-danger tabular-nums">
                {formatINR(s.totalPending)}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
