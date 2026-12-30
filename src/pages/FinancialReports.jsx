import React, { useCallback, useEffect, useState } from 'react';
import { Download, Printer, Search, ShieldAlert } from 'lucide-react';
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
 * Financial Reports page adapted natively to CodeSpark (pandi-fmsg) UI/UX — Admin Only.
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
      <div className="hf-scope ta-card text-center py-5">
        <div
          className="rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
          style={{ width: 46, height: 46, background: '#fef2f2', color: '#dc2626' }}
        >
          <ShieldAlert size={22} />
        </div>
        <h2 className="h5 fw-semibold text-dark mb-2">Admin Access Required</h2>
        <p className="text-muted small mb-0">
          Financial Reports, income vs expense summaries, and exports are restricted to the Admin role.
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

  const kpis = [
    {
      id: 'rev',
      label: 'Total Revenue',
      dotColor: '#16a34a',
      value: formatINR(ov.totalRevenue),
      unit: `${ov.revenueGrowthPct >= 0 ? '+' : ''}${ov.revenueGrowthPct}%`,
    },
    {
      id: 'exp',
      label: 'Total Expenses',
      dotColor: '#f59e0b',
      value: formatINR(ov.totalExpenses),
      unit: `${ov.expenseTransactions} txns`,
    },
    {
      id: 'net',
      label: 'Net Income',
      dotColor: '#1662e8',
      value: formatINR(ov.netIncome),
      unit: ov.netIncome >= 0 ? 'surplus' : 'deficit',
    },
    {
      id: 'pend',
      label: 'Pending Fees',
      dotColor: '#dc2626',
      value: formatINR(ov.outstandingFees),
      unit: `${ov.overdueStudents} overdue`,
    },
  ];

  return (
    <div className="hf-scope d-flex flex-column gap-4">
      {/* ROW 1: Exact mirror of FoodManagement SummaryCard (8) + QuickActions (4) */}
      <div className="row g-4 align-items-stretch">
        <div className="col-12 col-xl-8">
          <section className="row g-3 h-100" aria-label="Financial Overview">
            {kpis.map((m) => (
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
                  <div className="d-flex flex-column">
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
          <section className="row g-3 h-100" aria-label="Report Actions">
            <div className="col-12 col-sm-6">
              <button type="button" onClick={() => setExportOpen(true)} className="ta-blue-action-card w-100 h-100">
                <span className="ta-blue-action-icon">
                  <Download size={16} strokeWidth={2.2} />
                </span>
                <span className="fw-semibold" style={{ fontSize: '0.86rem' }}>
                  Export report
                </span>
              </button>
            </div>
            <div className="col-12 col-sm-6">
              <button type="button" onClick={() => window.print()} className="ta-blue-action-card w-100 h-100">
                <span className="ta-blue-action-icon">
                  <Printer size={16} strokeWidth={2.2} />
                </span>
                <span className="fw-semibold" style={{ fontSize: '0.86rem' }}>
                  Print summary
                </span>
              </button>
            </div>
          </section>
        </div>
      </div>

      {/* ROW 2: Assigned / Collection % / Paid Students / Hostel Filter */}
      <div className="row g-3 align-items-stretch">
        <div className="col-12 col-sm-6 col-xl-3">
          <div className="ta-card p-3 h-100">
            <div className="text-muted" style={{ fontSize: '0.76rem' }}>Total Fees Assigned (Billed)</div>
            <div className="fs-5 fw-bold text-dark ta-tabular mt-1 hf-kpi-num">{formatINR(ov.totalFeesAssigned)}</div>
          </div>
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <div className="ta-card p-3 h-100">
            <div className="text-muted" style={{ fontSize: '0.76rem' }}>Collection Percentage</div>
            <div className="fs-5 fw-bold text-success ta-tabular mt-1 hf-kpi-num">{ov.collectionPct.toFixed(1)}%</div>
          </div>
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <div className="ta-card p-3 h-100">
            <div className="text-muted" style={{ fontSize: '0.76rem' }}>Students Who Paid</div>
            <div className="fs-5 fw-bold text-dark ta-tabular mt-1 hf-kpi-num">{ov.studentsWhoPaid.toLocaleString('en-IN')}</div>
          </div>
        </div>
        <div className="col-12 col-sm-6 col-xl-3 hf-no-print">
          <div className="ta-card p-3 h-100 d-flex align-items-center justify-content-between gap-2">
            <span className="small text-muted fw-medium text-nowrap">Hostel</span>
            <select
              className="form-select form-select-sm hf-filter-ctrl flex-grow-1 hf-btn-touch"
              value={hostelId}
              onChange={(e) => { setHostelId(e.target.value); setPendPage(1); }}
              aria-label="Filter by hostel"
            >
              <option value="">All Hostels</option>
              {meta.hostels.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* ROW 3: Income vs Expense Chart (8) + Expense Summary by Category (4) */}
      <div className="row g-4 align-items-stretch">
        <div className="col-12 col-xl-8">
          <IncomeExpenseChart
            series={bundle?.series || []}
            mode={mode}
            onModeChange={setMode}
            totalRevenue={ov.totalRevenue}
            totalExpenses={ov.totalExpenses}
            yoy={bundle?.yoy}
          />
        </div>
        <div className="col-12 col-xl-4">
          <ExpenseCategoryCard
            categories={bundle?.categories || []}
            totalExpenses={ov.totalExpenses}
            onManage={() => setExpenseModalOpen(true)}
          />
        </div>
      </div>

      {/* ROW 4: Paid vs Pending Chart (8) + Room Occupancy & Revenue (4) */}
      <div className="row g-4 align-items-stretch">
        <div className="col-12 col-xl-8">
          <PaidPendingChart data={bundle?.paidPending || []} />
        </div>
        <div className="col-12 col-xl-4">
          <RoomRevenueCard roomRev={bundle?.roomRev} />
        </div>
      </div>

      {/* ROW 5: Search + Pending Fee Report */}
      <div className="d-flex justify-content-end hf-no-print">
        <div className="position-relative hf-report-search">
          <Search size={14} className="position-absolute top-50 translate-middle-y ms-2 text-muted" />
          <input
            type="text"
            className="form-control form-control-sm ps-4 hf-btn-touch"
            style={{ height: 36 }}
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
