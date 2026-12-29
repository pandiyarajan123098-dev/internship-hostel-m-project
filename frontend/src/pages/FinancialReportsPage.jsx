import React, { useCallback, useEffect, useState } from "react";
import { Download, Printer, ShieldAlert, TrendingUp } from "lucide-react";
import KpiCard from "../components/common/KpiCard.jsx";
import ExpenseCategoryCard from "../components/reports/ExpenseCategoryCard.jsx";
import ExpenseLedgerModal from "../components/reports/ExpenseLedgerModal.jsx";
import ExportReportModal from "../components/reports/ExportReportModal.jsx";
import IncomeExpenseChart from "../components/reports/IncomeExpenseChart.jsx";
import PaidPendingChart from "../components/reports/PaidPendingChart.jsx";
import PendingFeeReport from "../components/reports/PendingFeeReport.jsx";
import RoomRevenueCard from "../components/reports/RoomRevenueCard.jsx";
import { getFeeMeta } from "../services/feeService.js";
import { fetchFinancialReportBundle, fetchPendingFeeReport } from "../services/reportService.js";
import { formatINR } from "../utils/format.js";

/**
 * Financial Reports Module (Admin Only)
 * Visually matches Reference Screenshot 1:
 *   - 4 Hero KPIs + stacked Export Report / Print Summary buttons
 *   - Income vs Expense Recharts grouped bar chart (Weekly/Monthly/Yearly)
 *   - Expense Summary by Category horizontal bars
 *   - Paid vs Pending breakdown + Room Occupancy & Revenue
 *   - Pending Fee Report table
 */
export default function FinancialReportsPage({ role = "ADMIN", globalSearch = "", onNotify }) {
  const meta = getFeeMeta();
  const [mode, setMode] = useState("monthly");
  const [hostelId, setHostelId] = useState("");
  const [pendStatus, setPendStatus] = useState("");
  const [pendPage, setPendPage] = useState(1);

  const [bundle, setBundle] = useState(null);
  const [pending, setPending] = useState({ items: [], total: 0, totalPendingAmount: 0, page: 1, totalPages: 1 });
  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);

  const loadReports = useCallback(async () => {
    if (role !== "ADMIN") return;
    const [bRes, pRes] = await Promise.all([
      fetchFinancialReportBundle({ mode, hostelId }),
      fetchPendingFeeReport({ search: globalSearch, status: pendStatus, hostelId, page: pendPage, pageSize: 8 }),
    ]);
    setBundle(bRes);
    setPending(pRes);
  }, [role, mode, hostelId, globalSearch, pendStatus, pendPage]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  if (role !== "ADMIN") {
    return (
      <div className="hf-card p-10 text-center max-w-lg mx-auto my-10">
        <div className="w-12 h-12 rounded-full bg-hf-dangerBg text-hf-danger flex items-center justify-center mx-auto mb-3">
          <ShieldAlert size={24} />
        </div>
        <h2 className="text-[18px] font-bold text-hf-text">Admin Access Required</h2>
        <p className="text-[13.5px] text-hf-secondary mt-2 leading-relaxed">
          Unrestricted Financial Reports, income vs expense summaries, and hostel-wide exports are
          accessible only to the Hostel Administrator. Final enforcement is performed by the Team
          Leader&apos;s FastAPI backend.
        </p>
      </div>
    );
  }

  const ov = bundle?.overview || {
    totalRevenue: 0,
    totalFeesAssigned: 0,
    outstandingFees: 0,
    totalExpenses: 0,
    netIncome: 0,
    collectionPct: 0,
    overdueStudents: 0,
    studentsWhoPaid: 0,
    expenseTransactions: 0,
    revenueGrowthPct: 0,
  };

  return (
    <div className="space-y-5">
      {/* Top Hero Row matching Reference Screenshot 1 */}
      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-[repeat(4,minmax(0,1fr))_190px] gap-4 items-stretch">
        <KpiCard
          label="Total Revenue"
          hint="Actual Fee Collections"
          value={formatINR(ov.totalRevenue)}
          meta={`${ov.revenueGrowthPct >= 0 ? "+" : ""}${ov.revenueGrowthPct}% vs previous period`}
          metaTone={ov.revenueGrowthPct >= 0 ? "positive" : "danger"}
          badge={
            <div className="w-7 h-7 rounded-full bg-hf-successBg text-hf-success flex items-center justify-center shrink-0">
              <TrendingUp size={15} />
            </div>
          }
        />
        <KpiCard
          label="Total Expenses"
          hint="Recorded Active Outflow"
          value={formatINR(ov.totalExpenses)}
          meta={`${ov.expenseTransactions} transactions`}
        />
        <KpiCard
          label="Net Income"
          hint="Collections − Expenses"
          value={formatINR(ov.netIncome)}
          meta={ov.netIncome >= 0 ? "Positive net cash income" : "Operating deficit"}
          metaTone={ov.netIncome >= 0 ? "positive" : "danger"}
        />
        <KpiCard
          label="Pending Fees"
          hint="Excluded from Revenue"
          value={formatINR(ov.outstandingFees)}
          meta={`${ov.overdueStudents} students overdue`}
          metaTone="danger"
          badge={<span className="w-2.5 h-2.5 rounded-full bg-hf-danger mt-1 shrink-0" />}
        />

        {/* Stacked Export & Print Buttons matching Reference Screenshot 1 */}
        <div className="flex flex-row xl:flex-col gap-3 h-full md:col-span-2 xl:col-span-1 no-print">
          <button
            type="button"
            onClick={() => setExportOpen(true)}
            className="hf-btn-primary flex-1 xl:w-full h-full min-h-[44px]"
          >
            <Download size={16} />
            Export Report
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="hf-btn-primary flex-1 xl:w-full h-full min-h-[44px]"
          >
            <Printer size={16} />
            Print Summary
          </button>
        </div>
      </section>

      {/* Secondary Strip: Assigned Fees & Collection % + Hostel filter */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch">
        <div className="hf-card px-5 py-4 flex flex-col justify-center">
          <div className="text-[12px] text-hf-secondary font-medium">Total Fees Assigned (Billed)</div>
          <div className="text-[19px] font-bold text-hf-text tabular-nums mt-0.5">
            {formatINR(ov.totalFeesAssigned)}
          </div>
        </div>
        <div className="hf-card px-5 py-4 flex flex-col justify-center">
          <div className="text-[12px] text-hf-secondary font-medium">Collection Percentage</div>
          <div className="text-[19px] font-bold text-hf-success tabular-nums mt-0.5">
            {ov.collectionPct.toFixed(1)}%
          </div>
        </div>
        <div className="hf-card px-5 py-4 flex flex-col justify-center">
          <div className="text-[12px] text-hf-secondary font-medium">Students Who Paid</div>
          <div className="text-[19px] font-bold text-hf-text tabular-nums mt-0.5">
            {ov.studentsWhoPaid.toLocaleString("en-IN")}
          </div>
        </div>
        <div className="hf-card px-5 py-4 flex items-center justify-between gap-2 no-print">
          <span className="text-[12px] font-semibold text-hf-secondary whitespace-nowrap">Hostel Scope</span>
          <select
            value={hostelId}
            onChange={(e) => {
              setHostelId(e.target.value);
              setPendPage(1);
            }}
            className="hf-input !h-[38px] !px-2.5 !text-[12.5px] min-w-0 max-w-[170px]"
          >
            <option value="">All Hostels</option>
            {meta.hostels.map((h) => (
              <option key={h.id} value={h.id}>
                {h.name}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Middle Row: Income vs Expense Chart + Expense Summary by Category */}
      <section className="grid grid-cols-1 xl:grid-cols-[1.85fr_1fr] gap-4">
        <IncomeExpenseChart
          series={bundle?.series || []}
          mode={mode}
          onModeChange={setMode}
          totalRevenue={ov.totalRevenue}
          totalExpenses={ov.totalExpenses}
          yoy={bundle?.yoy}
        />
        <ExpenseCategoryCard
          categories={bundle?.categories || []}
          totalExpenses={ov.totalExpenses}
          onManage={() => setExpenseModalOpen(true)}
        />
      </section>

      {/* Analytics Row: Paid vs Pending + Room Occupancy & Revenue */}
      <section className="grid grid-cols-1 xl:grid-cols-[1.85fr_1fr] gap-4">
        <PaidPendingChart data={bundle?.paidPending || []} />
        <RoomRevenueCard roomRev={bundle?.roomRev} />
      </section>

      {/* Bottom Row: Pending Fee Report */}
      <PendingFeeReport
        items={pending.items}
        total={pending.total}
        totalPendingAmount={pending.totalPendingAmount}
        page={pending.page}
        totalPages={pending.totalPages}
        statusFilter={pendStatus}
        onStatusChange={(st) => {
          setPendStatus(st);
          setPendPage(1);
        }}
        onPageChange={setPendPage}
      />

      <ExpenseLedgerModal
        open={expenseModalOpen}
        onClose={() => setExpenseModalOpen(false)}
        onChanged={(msg) => {
          onNotify?.(msg);
          loadReports();
        }}
      />
      <ExportReportModal
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        pendingItems={pending.items}
        series={bundle?.series || []}
        mode={mode}
        onNotify={onNotify}
      />
    </div>
  );
}
