import React, { useCallback, useEffect, useState } from 'react';
import { AlertCircle, Download, Search, Shield } from 'lucide-react';
import FeeSummaryCards from '../components/fees/FeeSummaryCards';
import FeeStructuresModal from '../components/fees/FeeStructuresModal';
import GenerateFeesModal from '../components/fees/GenerateFeesModal';
import ReceiptPreviewPanel from '../components/fees/ReceiptPreviewPanel';
import RecordPaymentModal from '../components/fees/RecordPaymentModal';
import StatusBadge from '../components/fees/StatusBadge';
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
 * Fee Management page adapted natively to CodeSpark (pandi-fmsg) UI/UX.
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
    const reason = window.prompt('Enter reversal reason (transaction is preserved in audit trail):');
    if (!reason || reason.trim().length < 3) return;
    await reverseMockPayment(feeId, paymentId, reason.trim());
    onNotify?.('Payment reversed and remaining balance updated.');
    await loadData();
    setLedgerRow(null);
  };

  const handleExportCsv = () => {
    downloadCsv(
      'codespark_student_fee_ledger.csv',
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
    const kpis = [
      { id: 'assigned', label: 'Total Assigned', dot: '#1662e8', val: formatINR(ownFee?.totalAmount || 0, 2), unit: ownFee?.roomNumber || '-' },
      { id: 'paid', label: 'Amount Paid', dot: '#16a34a', val: formatINR(ownFee?.paidAmount || 0, 2), unit: 'confirmed' },
      { id: 'pending', label: 'Pending Due', dot: '#dc2626', val: formatINR(ownFee?.balanceAmount || 0, 2), unit: ownFee?.status || 'PENDING' },
      { id: 'due', label: 'Upcoming Due', dot: '#f59e0b', val: ownFee?.balanceAmount > 0 ? formatDate(ownFee.dueDate) : 'All Paid', unit: ownFee?.billingPeriodLabel || '-' },
    ];
    return (
      <div className="hf-scope d-flex flex-column gap-4">
        {ownFee?.actionRestricted && (
          <div className="hf-banner-danger d-flex align-items-center gap-2">
            <AlertCircle size={17} />
            <span><strong>Action Notice:</strong> {ownFee.restrictionReason}</span>
          </div>
        )}

        <div className="row g-3 align-items-stretch">
          {kpis.map((k) => (
            <div key={k.id} className="col-12 col-sm-6 col-xl-3">
              <div className="ta-card h-100 d-flex flex-column justify-content-center p-3">
                <div className="d-flex align-items-center gap-2 text-muted mb-2" style={{ fontSize: '0.78rem', fontWeight: 500 }}>
                  <span style={{ width: 7, height: 7, borderRadius: 9999, background: k.dot, display: 'inline-block' }} />
                  <span>{k.label}</span>
                </div>
                <span className="fs-5 fw-bold text-dark ta-tabular hf-kpi-num">{k.val}</span>
                <span className="text-muted mt-1" style={{ fontSize: '0.74rem' }}>{k.unit}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="row g-4 align-items-start">
          <div className="col-12 col-xl-8 d-flex flex-column gap-4">
            <section className="ta-card">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h2 className="h6 fw-semibold text-dark mb-0">Fee Breakdown — {ownFee?.billingPeriodLabel}</h2>
                <StatusBadge status={ownFee?.status || 'PENDING'} />
              </div>
              {(ownFee?.items || []).map((it, idx) => (
                <div key={idx} className="d-flex justify-content-between py-2 border-bottom small">
                  <span className="text-muted">{it.label}</span>
                  <span className="fw-medium ta-tabular">{formatINR(it.amount, 2)}</span>
                </div>
              ))}
              <div className="d-flex justify-content-between pt-3 fw-bold">
                <span>Total Assigned Fee</span>
                <span className="ta-tabular">{formatINR(ownFee?.totalAmount || 0, 2)}</span>
              </div>
            </section>

            <section className="ta-card">
              <h2 className="h6 fw-semibold text-dark mb-3">My Payment History</h2>
              <div className="ta-table-wrap">
                <table className="table ta-table hf-fee-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Mode / Ref</th>
                      <th className="text-end">Amount</th>
                      <th>Status</th>
                      <th className="text-end">Receipt</th>
                    </tr>
                  </thead>
                  <tbody>
                    {!ownFee?.payments?.length ? (
                      <tr><td colSpan={5} className="text-center text-muted py-4">No payments recorded yet.</td></tr>
                    ) : (
                      ownFee.payments.map((p) => (
                        <tr key={p.id}>
                          <td className="text-nowrap">{formatDate(p.paymentDate)}</td>
                          <td><div>{String(p.paymentMode).replace('_', ' ')}</div><div className="text-muted" style={{ fontSize: '0.72rem' }}>{p.transactionRef}</div></td>
                          <td className="text-end fw-semibold text-success ta-tabular text-nowrap">{formatINR(p.amount, 2)}</td>
                          <td><StatusBadge status={p.status} /></td>
                          <td className="text-end"><button type="button" onClick={() => setActiveReceipt(p)} className="btn btn-sm btn-ta-outline py-1 px-2" style={{ fontSize: '0.75rem' }}>View</button></td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
          <div className="col-12 col-xl-4">
            <ReceiptPreviewPanel receipt={activeReceipt} />
          </div>
        </div>
      </div>
    );
  }

  // ==================== WARDEN / MANAGER RESTRICTED VIEW ====================
  if (effectiveRole === 'WARDEN') {
    const hName = meta.hostels.find((h) => h.id === assignedHostelId)?.name || 'Assigned Hostel';
    const wKpis = [
      { id: 'st', label: 'Assigned Students', dot: '#1662e8', val: summary?.totalStudents || 0, unit: hName.split(' ')[0] },
      { id: 'paid', label: 'Fully Paid', dot: '#16a34a', val: summary?.fullyPaidStudents || 0, unit: `${summary?.completionPercentage || 0}%` },
      { id: 'part', label: 'Partial / Unpaid', dot: '#f59e0b', val: (summary?.partiallyPaidStudents || 0) + (summary?.unpaidStudents || 0), unit: 'students' },
      { id: 'od', label: 'Overdue', dot: '#dc2626', val: summary?.overdueStudents || 0, unit: 'follow up' },
    ];
    return (
      <div className="hf-scope d-flex flex-column gap-4">
        <div className="hf-banner-info d-flex align-items-start gap-2">
          <Shield size={16} className="mt-1 flex-shrink-0" />
          <span>
            <strong>{hName} — Restricted Manager / Warden View:</strong> You can view assigned
            hostel fee statuses, due dates, and restriction flags only. Fee configuration, payment
            recording, and cross-hostel financial reports require Admin access.
          </span>
        </div>

        <div className="row g-3 align-items-stretch">
          {wKpis.map((k) => (
            <div key={k.id} className="col-12 col-sm-6 col-md-3">
              <div className="ta-card h-100 d-flex flex-column justify-content-center p-3">
                <div className="d-flex align-items-center gap-2 text-muted mb-2" style={{ fontSize: '0.78rem', fontWeight: 500 }}>
                  <span style={{ width: 7, height: 7, borderRadius: 9999, background: k.dot, display: 'inline-block' }} />
                  <span className="text-truncate">{k.label}</span>
                </div>
                <div className="d-flex align-items-baseline gap-1 flex-wrap">
                  <span className="fs-4 fw-bold text-dark ta-tabular hf-kpi-num">{k.val}</span>
                  <span className="text-muted" style={{ fontSize: '0.74rem' }}>{k.unit}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="d-flex flex-wrap gap-2">
          <div className="position-relative flex-grow-1" style={{ maxWidth: 260, minWidth: 180 }}>
            <Search size={14} className="position-absolute top-50 translate-middle-y ms-2 text-muted" />
            <input
              type="text"
              className="form-control form-control-sm ps-4 hf-btn-touch"
              style={{ height: 36 }}
              placeholder="Search student or room..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
          <select className="form-select form-select-sm hf-filter-ctrl hf-btn-touch" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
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
    <div className="hf-scope d-flex flex-column gap-4">
      <FeeSummaryCards
        summary={summary}
        onOpenGenerate={() => setGenOpen(true)}
        onOpenRecordPayment={() => {
          setPayTarget(ledger.items.find((r) => r.balanceAmount > 0) || null);
          setPayModalOpen(true);
        }}
        onOpenStructures={() => setStructOpen(true)}
      />

      {/* Filter Bar using native CodeSpark form-select-sm controls */}
      <div className="ta-card p-3 hf-no-print">
        <div className="d-flex flex-wrap flex-xl-nowrap align-items-center justify-content-between gap-2 hf-filter-bar-inner">
          <div className="d-flex flex-wrap flex-xl-nowrap align-items-center gap-2 flex-grow-1 min-w-0 hf-filter-controls">
            <div className="position-relative flex-shrink-0 hf-filter-search">
              <Search size={14} className="position-absolute top-50 translate-middle-y ms-2 text-muted" />
              <input
                type="text"
                className="form-control form-control-sm ps-4 hf-btn-touch"
                style={{ height: 36 }}
                placeholder="Search ID, name…"
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              />
            </div>
            <select className="form-select form-select-sm hf-filter-ctrl" style={{ maxWidth: 165 }} value={periodCode} onChange={(e) => { setPeriodCode(e.target.value); setPage(1); }}>
              {meta.billingPeriods.map((p) => <option key={p.code} value={p.code}>{p.label}</option>)}
            </select>
            <select className="form-select form-select-sm hf-filter-ctrl" style={{ maxWidth: 145 }} value={hostelId} onChange={(e) => { setHostelId(e.target.value); setPage(1); }}>
              <option value="">All Hostels</option>
              {meta.hostels.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}
            </select>
            <select className="form-select form-select-sm hf-filter-ctrl" style={{ maxWidth: 112 }} value={department} onChange={(e) => { setDepartment(e.target.value); setPage(1); }}>
              <option value="">All Depts</option>
              {meta.departments.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
            <select className="form-select form-select-sm hf-filter-ctrl" style={{ maxWidth: 108 }} value={year} onChange={(e) => { setYear(e.target.value); setPage(1); }}>
              <option value="">All Years</option>
              {meta.years.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
            <select className="form-select form-select-sm hf-filter-ctrl" style={{ maxWidth: 122 }} value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
              <option value="">All Statuses</option>
              <option value="PAID">Paid</option>
              <option value="PARTIALLY_PAID">Partially Paid</option>
              <option value="PENDING">Pending</option>
              <option value="OVERDUE">Overdue</option>
              <option value="UNPAID">Unpaid</option>
            </select>
            <select className="form-select form-select-sm hf-filter-ctrl" style={{ maxWidth: 145 }} value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="pending_desc">Highest Pending</option>
              <option value="pending_asc">Lowest Pending</option>
              <option value="due_asc">Due Date</option>
              <option value="name_asc">Name (A–Z)</option>
              <option value="id_asc">Student ID</option>
            </select>
          </div>
          <button
            type="button"
            onClick={handleExportCsv}
            className="btn btn-sm btn-ta-outline d-inline-flex align-items-center gap-1 px-3 flex-shrink-0 hf-filter-export"
            style={{ height: 36 }}
          >
            <Download size={14} />
            <span>Export</span>
          </button>
        </div>
      </div>

      {/* Full-width Ledger Table + Receipt Preview Panel below */}
      <div className="row g-4 align-items-start">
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
        <div className="col-12 col-lg-6 col-xl-5">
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
