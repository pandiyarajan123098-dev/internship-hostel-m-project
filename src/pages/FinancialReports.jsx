import React, { useCallback, useEffect, useState } from 'react';
import { Download, Printer, Search, ShieldAlert, TrendingUp } from 'lucide-react';
import KpiCard from '../components/fees/KpiCard';
import ExpenseCategoryCard from '../components/reports/ExpenseCategoryCard';
import ExpenseLedgerModal from '../components/reports/ExpenseLedgerModal';
import ExportReportModal from '../components/reports/ExportReportModal';
import IncomeExpenseChart from '../components/reports/IncomeExpenseChart';
import PaidPendingChart from '../components/reports/PaidPendingChart';
import PendingFeeReport from '../components/reports/PendingFeeReport';
import RoomRevenueCard from '../components/reports/RoomRevenueCard';
import { getFeeMeta } from '../services/feeService';
import { fetchFinancialReportBundle, fetchPendingFeeReport } from '../services/reportService';
import { formatINR } from '../utils/feeFormat';
import '../styles/fees-reports.css';

/**
 * Integrated Financial Reports module for CodeSpark (pandi-fmsg) — Admin Only.
 */
export default function FinancialReports({ userRole = 'ADMIN', onNotify }) {
  const meta = getFeeMeta();
  const [mode, setMode] = useState('monthly');
  const [hostelId, setHostelId] = useState('');
  const [search, setSearch] = useState('');
  const [pendStatus, setPendStatus] = useState('');
  const [pendPage, setPendPage] = useState(1);

  const [bundle, setBundle] = useState(null);
  const [pending, setPending] = useState({ items: [], total: 0, totalPendingAmount: 0, page: 1, totalPages: 1 });
  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);

  const loadReports = useCallback(async () => {
    if (userRole !== 'ADMIN') return;
    const [bRes, pRes] = await Promise.all([
      fetchFinancialReportBundle({ mode, hostelId }),
      fetchPendingFeeReport({ search, status: pendStatus, hostelId, page: pendPage, pageSize: 8 }),
    ]);
    setBundle(bRes);
    setPending(pRes);
  }, [userRole, mode, hostelId, search, pendStatus, pendPage]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  if (userRole !== 'ADMIN') {
    return (
      <div className="hf-module ta-card p-5 text-center mx-auto my-4" style={{ maxWidth: 520 }}>
        <div
          className="rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
          style={{ width: 48, height: 48, background: '#FEE2E2', color: '#DC2626' }}
        >
          <ShieldAlert size={24} />
        </div>
        <h2 className="h5 fw-bold text-dark">Admin Access Required</h2>
        <p className="text-muted small mb-0">
          Unrestricted Financial Reports, income vs expense summaries, and exports are restricted
          to the Hostel Administrator.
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
    <div className="hf-module d-flex flex-column gap-4">
      {/* Row 1: 4 Hero KPIs + Stacked Export & Print */}
      <div className="row g-3 align-items-stretch">
        <div className="col-12 col-sm-6 col-xl">
          <KpiCard
            label="Total Revenue"
            hint="Actual Fee Collections"
            value={formatINR(ov.totalRevenue)}
            meta={`${ov.revenueGrowthPct >= 0 ? '+' : ''}${ov.revenueGrowthPct}% vs previous period`}
            metaTone={ov.revenueGrowthPct >= 0 ? 'positive' : 'danger'}
            badge={
              <span className="rounded-circle d-inline-flex align-items-center justify-content-center" style={{ width: 28, height: 28, background: '#DCFCE7', color: '#16A34A' }}>
                <TrendingUp size={15} />
              </span>
            }
          />
        </div>
        <div className="col-12 col-sm-6 col-xl">
          <KpiCard label="Total Expenses" hint="Recorded Active Outflow" value={formatINR(ov.totalExpenses)} meta={`${ov.expenseTransactions} transactions`} />
        </div>
        <div className="col-12 col-sm-6 col-xl">
          <KpiCard
            label="Net Income"
            hint="Collections − Expenses"
            value={formatINR(ov.netIncome)}
            meta={ov.netIncome >= 0 ? 'Positive net cash income' : 'Operating deficit'}
            metaTone={ov.netIncome >= 0 ? 'positive' : 'danger'}
          />
        </div>
        <div className="col-12 col-sm-6 col-xl">
          <KpiCard
            label="Pending Fees"
            hint="Excluded from Revenue"
            value={formatINR(ov.outstandingFees)}
            meta={`${ov.overdueStudents} students overdue`}
            metaTone="danger"
            badge={<span className="rounded-circle" style={{ width: 10, height: 10, background: '#DC2626', marginTop: 6 }} />}
          />
        </div>
        <div className="col-12 col-xl-auto hf-no-print" style={{ minWidth: '185px' }}>
          <div className="d-flex flex-row flex-xl-column gap-2 h-100">
            <button type="button" onClick={() => setExportOpen(true)} className="btn btn-ta-primary flex-fill d-inline-flex align-items-center justify-content-center gap-2">
              <Download size={16} />
              Export Report
            </button>
            <button type="button" onClick={() => window.print()} className="btn btn-ta-primary flex-fill d-inline-flex align-items-center justify-content-center gap-2">
              <Printer size={16} />
              Print Summary
            </button>
          </div>
        </div>
      </div>

      {/* Row 2: Secondary KPI Strip + Hostel Scope + Search */}
      <div className="row g-3 align-items-stretch">
        <div className="col-12 col-sm-6 col-xl-3">
          <div className="ta-card p-3 h-100">
            <div className="text-muted small">Total Fees Assigned (Billed)</div>
            <div className="fs-5 fw-bold hf-tabular mt-1">{formatINR(ov.totalFeesAssigned)}</div>
          </div>
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <div className="ta-card p-3 h-100">
            <div className="text-muted small">Collection Percentage</div>
            <div className="fs-5 fw-bold text-success hf-tabular mt-1">{ov.collectionPct.toFixed(1)}%</div>
          </div>
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <div className="ta-card p-3 h-100">
            <div className="text-muted small">Students Who Paid</div>
            <div className="fs-5 fw-bold hf-tabular mt-1">{ov.studentsWhoPaid.toLocaleString('en-IN')}</div>
          </div>
        </div>
        <div className="col-12 col-sm-6 col-xl-3 hf-no-print">
          <div className="ta-card p-3 h-100 d-flex align-items-center justify-content-between gap-2">
            <span className="small fw-semibold text-muted text-nowrap">Hostel</span>
            <select
              className="form-select hf-filter-select"
              value={hostelId}
              onChange={(e) => { setHostelId(e.target.value); setPendPage(1); }}
            >
              <option value="">All Hostels</option>
              {meta.hostels.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Row 3: Income vs Expense + Expense Category */}
      <div className="row g-3 align-items-stretch">
        <div className="col-12 col-xl-8">
          <IncomeExpenseChart series={bundle?.series || []} mode={mode} onModeChange={setMode} totalRevenue={ov.totalRevenue} totalExpenses={ov.totalExpenses} yoy={bundle?.yoy} />
        </div>
        <div className="col-12 col-xl-4">
          <ExpenseCategoryCard categories={bundle?.categories || []} totalExpenses={ov.totalExpenses} onManage={() => setExpenseModalOpen(true)} />
        </div>
      </div>

      {/* Row 4: Paid vs Pending + Room Occupancy & Revenue */}
      <div className="row g-3 align-items-stretch">
        <div className="col-12 col-xl-8">
          <PaidPendingChart data={bundle?.paidPending || []} />
        </div>
        <div className="col-12 col-xl-4">
          <RoomRevenueCard roomRev={bundle?.roomRev} />
        </div>
      </div>

      {/* Row 5: Pending Fee Report Search + Table */}
      <div className="d-flex justify-content-end hf-no-print">
        <div className="position-relative" style={{ width: 260 }}>
          <Search size={14} className="position-absolute top-50 translate-middle-y ms-2 text-muted" />
          <input
            type="text"
            className="form-control ps-4"
            style={{ height: 38, fontSize: '0.8rem', borderRadius: 8 }}
            placeholder="Search pending student or ID…"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPendPage(1); }}
          />
        </div>
      </div>
      <PendingFeeReport
        items={pending.items}
        total={pending.total}
        totalPendingAmount={pending.totalPendingAmount}
        page={pending.page}
        totalPages={pending.totalPages}
        statusFilter={pendStatus}
        onStatusChange={(st) => { setPendStatus(st); setPendPage(1); }}
        onPageChange={setPendPage}
      />

      <ExpenseLedgerModal open={expenseModalOpen} onClose={() => setExpenseModalOpen(false)} onChanged={(msg) => { onNotify?.(msg); loadReports(); }} />
      <ExportReportModal open={exportOpen} onClose={() => setExportOpen(false)} pendingItems={pending.items} series={bundle?.series || []} mode={mode} onNotify={onNotify} />
    </div>
  );
}
