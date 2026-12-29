import React, { useCallback, useEffect, useState } from 'react';
import { AlertCircle, Download, Search, Shield } from 'lucide-react';
import KpiCard from '../components/fees/KpiCard';
import StatusBadge from '../components/fees/StatusBadge';
import FeeDashboardStats from '../components/fees/FeeDashboardStats';
import FeeStructuresModal from '../components/fees/FeeStructuresModal';
import GenerateFeesModal from '../components/fees/GenerateFeesModal';
import ReceiptPreviewPanel from '../components/fees/ReceiptPreviewPanel';
import RecordPaymentModal from '../components/fees/RecordPaymentModal';
import StudentFeeTable from '../components/fees/StudentFeeTable';
import StudentLedgerModal from '../components/fees/StudentLedgerModal';
import {
  fetchFeeDashboardSummary,
  fetchStudentFeeLedger,
  fetchStudentOwnFees,
  getFeeMeta,
  reverseMockPayment,
} from '../services/feeService';
import { downloadCsv, formatDate, formatINR } from '../utils/feeFormat';
import '../styles/fees-reports.css';

/**
 * Integrated Fee Management module for CodeSpark (pandi-fmsg).
 * Maps pandi-fmsg's MANAGER role -> restricted Warden hostel-scoped view.
 */
export default function FeeManagement({ userRole = 'ADMIN', onNotify }) {
  const effectiveRole = userRole === 'MANAGER' ? 'WARDEN' : userRole;
  const assignedHostelId = 'BLK-A';
  const studentCode = 'STU-1001';

  const meta = getFeeMeta();
  const [periodCode, setPeriodCode] = useState('2026-12');
  const [hostelId, setHostelId] = useState(effectiveRole === 'WARDEN' ? assignedHostelId : '');
  const [department, setDepartment] = useState('');
  const [year, setYear] = useState('');
  const [status, setStatus] = useState('');
  const [sortBy, setSortBy] = useState('pending_desc');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const [summary, setSummary] = useState(null);
  const [ledger, setLedger] = useState({ items: [], total: 0, page: 1, pageSize: 10, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [ownFee, setOwnFee] = useState(null);

  const [activeReceipt, setActiveReceipt] = useState(null);
  const [payModalOpen, setPayModalOpen] = useState(false);
  const [payTarget, setPayTarget] = useState(null);
  const [genOpen, setGenOpen] = useState(false);
  const [structOpen, setStructOpen] = useState(false);
  const [ledgerRow, setLedgerRow] = useState(null);

  useEffect(() => {
    setHostelId(effectiveRole === 'WARDEN' ? assignedHostelId : '');
    setPage(1);
  }, [effectiveRole]);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      if (effectiveRole === 'STUDENT') {
        const own = await fetchStudentOwnFees(studentCode);
        setOwnFee(own);
        setActiveReceipt(own?.payments?.[0] || null);
        return;
      }
      const scopedHostel = effectiveRole === 'WARDEN' ? assignedHostelId : hostelId;
      const [sumRes, ledRes] = await Promise.all([
        fetchFeeDashboardSummary({ hostelId: scopedHostel, periodCode }),
        fetchStudentFeeLedger({
          search,
          hostelId: scopedHostel,
          department,
          year,
          periodCode,
          status,
          sortBy,
          page,
          pageSize: 10,
        }),
      ]);
      setSummary(sumRes);
      setLedger(ledRes);
      setActiveReceipt((prev) => prev || ledRes.items.find((r) => r.payments?.length > 0)?.payments?.[0] || null);
    } finally {
      setLoading(false);
    }
  }, [effectiveRole, hostelId, periodCode, search, department, year, status, sortBy, page]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handlePaymentSuccess = async (payment) => {
    setActiveReceipt(payment);
    onNotify?.(`Payment recorded! Receipt #${payment.receiptNumber} issued.`);
    await loadData();
  };

  const handleReversePayment = async (feeId, paymentId) => {
    const reason = window.prompt('Enter reversal reason (transaction is kept in audit trail):');
    if (!reason || reason.trim().length < 3) return;
    await reverseMockPayment(feeId, paymentId, reason.trim());
    onNotify?.('Payment reversed and remaining balance updated.');
    await loadData();
    setLedgerRow(null);
  };

  const handleExportCsv = () => {
    downloadCsv(
      'hostelflow_student_fee_ledger.csv',
      ['Student ID', 'Name', 'Department', 'Year', 'Room', 'Hostel', 'Total Fee', 'Paid', 'Pending', 'Due Date', 'Status'],
      ledger.items.map((r) => [
        r.studentId, r.studentName, r.department, r.year, r.roomNumber,
        r.hostelName, r.totalAmount, r.paidAmount, r.balanceAmount, r.dueDate, r.status,
      ])
    );
    onNotify?.('Exported current ledger page to CSV.');
  };

  // ==================== STUDENT VIEW ====================
  if (effectiveRole === 'STUDENT') {
    return (
      <div className="hf-module d-flex flex-column gap-4">
        {ownFee?.actionRestricted && (
          <div className="hf-banner-danger d-flex align-items-center gap-2">
            <AlertCircle size={18} />
            <span><strong>Action Notice:</strong> {ownFee.restrictionReason}</span>
          </div>
        )}

        <div className="row g-3 align-items-stretch">
          <div className="col-12 col-sm-6 col-xl-3">
            <KpiCard label="Total Assigned Fees" value={formatINR(ownFee?.totalAmount || 0, 2)} meta={ownFee ? `${ownFee.hostelName} · Room ${ownFee.roomNumber}` : '-'} />
          </div>
          <div className="col-12 col-sm-6 col-xl-3">
            <KpiCard label="Amount Already Paid" value={formatINR(ownFee?.paidAmount || 0, 2)} meta="Confirmed transactions" metaTone="positive" />
          </div>
          <div className="col-12 col-sm-6 col-xl-3">
            <KpiCard label="Remaining Pending" value={formatINR(ownFee?.balanceAmount || 0, 2)} meta={<StatusBadge status={ownFee?.status || 'PENDING'} />} />
          </div>
          <div className="col-12 col-sm-6 col-xl-3">
            <KpiCard label="Upcoming Due Date" value={ownFee?.balanceAmount > 0 ? formatDate(ownFee.dueDate) : 'All Settled'} meta={ownFee?.billingPeriodLabel || '-'} metaTone={ownFee?.isOverdue ? 'danger' : 'default'} />
          </div>
        </div>

        <div className="row g-3 align-items-start">
          <div className="col-12 col-xxl-8 d-flex flex-column gap-3">
            <div className="ta-card p-4">
              <h2 className="h6 fw-semibold text-dark mb-3">Fee Breakdown — {ownFee?.billingPeriodLabel}</h2>
              {(ownFee?.items || []).map((it, idx) => (
                <div key={idx} className="d-flex justify-content-between py-2 border-bottom small">
                  <span className="text-muted">{it.label}</span>
                  <span className="fw-semibold hf-tabular">{formatINR(it.amount, 2)}</span>
                </div>
              ))}
              <div className="d-flex justify-content-between pt-3 fw-bold">
                <span>Total Assigned Fee</span>
                <span className="hf-tabular">{formatINR(ownFee?.totalAmount || 0, 2)}</span>
              </div>
            </div>

            <div className="ta-card p-0 overflow-hidden">
              <div className="px-4 py-3 border-bottom"><h2 className="h6 fw-semibold text-dark mb-0">My Payment History</h2></div>
              <div className="hf-table-wrap">
                <table className="hf-table">
                  <thead>
                    <tr>
                      <th className="ps-4">Date</th>
                      <th>Mode / Reference</th>
                      <th className="text-end">Paid Amount</th>
                      <th>Status</th>
                      <th className="pe-4">Receipt</th>
                    </tr>
                  </thead>
                  <tbody>
                    {!ownFee?.payments?.length ? (
                      <tr><td colSpan={5} className="text-center py-4 text-muted">No payments recorded yet.</td></tr>
                    ) : (
                      ownFee.payments.map((p) => (
                        <tr key={p.id}>
                          <td className="ps-4 text-nowrap">{formatDate(p.paymentDate)}</td>
                          <td><div>{String(p.paymentMode).replace('_', ' ')}</div><div className="text-muted" style={{ fontSize: '0.7rem' }}>{p.transactionRef}</div></td>
                          <td className="text-end fw-semibold text-success hf-tabular text-nowrap">{formatINR(p.amount, 2)}</td>
                          <td><StatusBadge status={p.status} /></td>
                          <td className="pe-4"><button type="button" onClick={() => setActiveReceipt(p)} className="hf-btn-xs">View Receipt</button></td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="col-12 col-xxl-4">
            <ReceiptPreviewPanel receipt={activeReceipt} />
          </div>
        </div>
      </div>
    );
  }

  // ==================== WARDEN / MANAGER RESTRICTED VIEW ====================
  if (effectiveRole === 'WARDEN') {
    const hName = meta.hostels.find((h) => h.id === assignedHostelId)?.name || 'Assigned Hostel';
    return (
      <div className="hf-module d-flex flex-column gap-4">
        <div className="hf-banner-info d-flex align-items-start gap-2">
          <Shield size={17} className="mt-1 flex-shrink-0" />
          <span>
            <strong>{hName} — Restricted Warden / Manager View:</strong> You can monitor assigned
            hostel fee status, due dates, and restriction flags only. Fee configuration, payment
            recording, reversals, and unrestricted financial reports are restricted to Admin.
          </span>
        </div>

        <div className="row g-3 align-items-stretch">
          <div className="col-12 col-sm-6 col-xl-3"><KpiCard label="Assigned Students" value={summary?.totalStudents || 0} meta={hName} /></div>
          <div className="col-12 col-sm-6 col-xl-3"><KpiCard label="Fully Paid" value={summary?.fullyPaidStudents || 0} meta={`${summary?.completionPercentage || 0}% completed`} metaTone="positive" /></div>
          <div className="col-12 col-sm-6 col-xl-3"><KpiCard label="Partially Paid / Unpaid" value={(summary?.partiallyPaidStudents || 0) + (summary?.unpaidStudents || 0)} meta={`${summary?.partiallyPaidStudents || 0} partial · ${summary?.unpaidStudents || 0} unpaid`} metaTone="warning" /></div>
          <div className="col-12 col-sm-6 col-xl-3"><KpiCard label="Overdue Students" value={summary?.overdueStudents || 0} meta="Follow up for pending dues" metaTone="danger" /></div>
        </div>

        <div className="d-flex flex-wrap gap-2">
          <div className="position-relative" style={{ maxWidth: 260 }}>
            <Search size={15} className="position-absolute top-50 translate-middle-y ms-2 text-muted" />
            <input
              type="text"
              className="form-control ps-4"
              style={{ height: 38, fontSize: '0.8rem' }}
              placeholder="Search student or room..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
          <select className="form-select hf-filter-select" style={{ width: 'auto' }} value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
            <option value="">All Statuses</option>
            <option value="OVERDUE">Overdue</option>
            <option value="PENDING">Pending</option>
            <option value="PARTIALLY_PAID">Partially Paid</option>
            <option value="PAID">Paid</option>
          </select>
        </div>

        <StudentFeeTable
          items={ledger.items}
          total={ledger.total}
          page={ledger.page}
          pageSize={ledger.pageSize}
          totalPages={ledger.totalPages}
          loading={loading}
          onPageChange={setPage}
          readOnlyWarden
        />
      </div>
    );
  }

  // ==================== ADMIN FULL FINANCIAL VIEW ====================
  return (
    <div className="hf-module d-flex flex-column gap-4">
      <FeeDashboardStats
        summary={summary}
        onOpenGenerate={() => setGenOpen(true)}
        onOpenRecordPayment={() => {
          setPayTarget(ledger.items.find((r) => r.balanceAmount > 0) || null);
          setPayModalOpen(true);
        }}
        onOpenStructures={() => setStructOpen(true)}
      />

      {/* Filter Bar */}
      <div className="d-flex flex-wrap flex-xl-nowrap align-items-center justify-content-between gap-2 hf-no-print">
        <div className="d-flex flex-wrap flex-xl-nowrap align-items-center gap-2 flex-grow-1 min-w-0">
          <div className="position-relative flex-shrink-0" style={{ width: 170 }}>
            <Search size={14} className="position-absolute top-50 translate-middle-y ms-2 text-muted" />
            <input
              type="text"
              className="form-control ps-4"
              style={{ height: 38, fontSize: '0.78rem', borderRadius: 8 }}
              placeholder="Search ID, name…"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
          <select className="form-select hf-filter-select" value={periodCode} onChange={(e) => { setPeriodCode(e.target.value); setPage(1); }}>
            {meta.billingPeriods.map((p) => <option key={p.code} value={p.code}>Month: {p.label}</option>)}
          </select>
          <select className="form-select hf-filter-select" value={hostelId} onChange={(e) => { setHostelId(e.target.value); setPage(1); }}>
            <option value="">Hostel: All</option>
            {meta.hostels.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}
          </select>
          <select className="form-select hf-filter-select" value={department} onChange={(e) => { setDepartment(e.target.value); setPage(1); }}>
            <option value="">Dept: All</option>
            {meta.departments.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
          <select className="form-select hf-filter-select" value={year} onChange={(e) => { setYear(e.target.value); setPage(1); }}>
            <option value="">Year: All</option>
            {meta.years.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
          <select className="form-select hf-filter-select" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
            <option value="">Status: All</option>
            <option value="PAID">Paid</option>
            <option value="PARTIALLY_PAID">Partially Paid</option>
            <option value="PENDING">Pending</option>
            <option value="OVERDUE">Overdue</option>
            <option value="UNPAID">Unpaid</option>
          </select>
          <select className="form-select hf-filter-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="pending_desc">Sort: Highest Pending</option>
            <option value="pending_asc">Sort: Lowest Pending</option>
            <option value="due_asc">Sort: Due Date</option>
            <option value="name_asc">Sort: Name (A–Z)</option>
            <option value="id_asc">Sort: Student ID</option>
          </select>
        </div>
        <button type="button" onClick={handleExportCsv} className="btn btn-ta-outline d-inline-flex align-items-center gap-2 flex-shrink-0" style={{ height: 38, fontSize: '0.78rem', padding: '0 0.85rem' }}>
          <Download size={14} />
          Export
        </button>
      </div>

      {/* Ledger + Receipt Preview (full-width table so all 9 columns & Record Payment fit cleanly with zero clipping) */}
      <div className="row g-3 align-items-start">
        <div className="col-12">
          <StudentFeeTable
            items={ledger.items}
            total={ledger.total}
            page={ledger.page}
            pageSize={ledger.pageSize}
            totalPages={ledger.totalPages}
            loading={loading}
            onPageChange={setPage}
            onRecordPayment={(row) => { setPayTarget(row); setPayModalOpen(true); }}
            onPreviewReceipt={(rcpt) => setActiveReceipt(rcpt)}
            onViewLedger={(row) => setLedgerRow(row)}
          />
        </div>
        <div className="col-12 col-lg-6 col-xl-5 col-xxl-4">
          <ReceiptPreviewPanel receipt={activeReceipt} />
        </div>
      </div>

      <GenerateFeesModal open={genOpen} onClose={() => setGenOpen(false)} hostels={meta.hostels} years={meta.years} onNotify={onNotify} />
      <RecordPaymentModal open={payModalOpen} onClose={() => setPayModalOpen(false)} feeRow={payTarget} onSuccess={handlePaymentSuccess} />
      <StudentLedgerModal open={Boolean(ledgerRow)} onClose={() => setLedgerRow(null)} feeRow={ledgerRow} onReversePayment={handleReversePayment} onPreviewReceipt={(rcpt) => setActiveReceipt(rcpt)} />
      <FeeStructuresModal open={structOpen} onClose={() => setStructOpen(false)} onNotify={onNotify} />
    </div>
  );
}
