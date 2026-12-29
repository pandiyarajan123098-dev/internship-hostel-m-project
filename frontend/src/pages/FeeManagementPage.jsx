import React, { useCallback, useEffect, useState } from "react";
import { AlertCircle, Download, Shield } from "lucide-react";
import KpiCard from "../components/common/KpiCard.jsx";
import StatusBadge from "../components/common/StatusBadge.jsx";
import FeeDashboardStats from "../components/fees/FeeDashboardStats.jsx";
import FeeStructuresDrawer from "../components/fees/FeeStructuresDrawer.jsx";
import GenerateFeesModal from "../components/fees/GenerateFeesModal.jsx";
import ReceiptPreviewPanel from "../components/fees/ReceiptPreviewPanel.jsx";
import RecordPaymentModal from "../components/fees/RecordPaymentModal.jsx";
import StudentFeeTable from "../components/fees/StudentFeeTable.jsx";
import StudentLedgerModal from "../components/fees/StudentLedgerModal.jsx";
import {
  fetchFeeDashboardSummary,
  fetchStudentFeeLedger,
  fetchStudentOwnFees,
  getFeeMeta,
  reverseMockPayment,
} from "../services/feeService.js";
import { downloadCsv, formatDate, formatINR } from "../utils/format.js";

/**
 * Fee Management Module — supports all three RBAC views:
 *   - ADMIN: Full financial access, KPIs, progress ring, ledger, generation, payments, receipts, structures
 *   - WARDEN: Restricted assigned-hostel operational view (fee status, due dates, restrictions only)
 *   - STUDENT: Strictly private personal fees, breakdown, payment history & printable receipt
 */
export default function FeeManagementPage({
  role = "ADMIN",
  assignedHostelId = "BLK-A",
  studentCode = "STU-1001",
  globalSearch = "",
  onNotify,
}) {
  const meta = getFeeMeta();
  const [periodCode, setPeriodCode] = useState("2026-12");
  const [hostelId, setHostelId] = useState(role === "WARDEN" ? assignedHostelId : "");
  const [department, setDepartment] = useState("");
  const [year, setYear] = useState("");
  const [status, setStatus] = useState("");
  const [sortBy, setSortBy] = useState("pending_desc");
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
    setHostelId(role === "WARDEN" ? assignedHostelId : "");
    setPage(1);
  }, [role, assignedHostelId]);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      if (role === "STUDENT") {
        const own = await fetchStudentOwnFees(studentCode);
        setOwnFee(own);
        setActiveReceipt(own?.payments?.[0] || null);
        return;
      }
      const effectiveHostel = role === "WARDEN" ? assignedHostelId : hostelId;
      const [sumRes, ledRes] = await Promise.all([
        fetchFeeDashboardSummary({ hostelId: effectiveHostel, periodCode }),
        fetchStudentFeeLedger({
          search: globalSearch,
          hostelId: effectiveHostel,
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
      if (!activeReceipt) {
        const firstWithReceipt = ledRes.items.find((r) => r.payments?.length > 0);
        if (firstWithReceipt) setActiveReceipt(firstWithReceipt.payments[0]);
      }
    } finally {
      setLoading(false);
    }
  }, [role, assignedHostelId, studentCode, hostelId, periodCode, globalSearch, department, year, status, sortBy, page, activeReceipt]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handlePaymentSuccess = async (payment) => {
    setActiveReceipt(payment);
    onNotify?.(`Payment recorded! Receipt #${payment.receiptNumber} issued.`);
    await loadData();
  };

  const handleReversePayment = async (feeId, paymentId) => {
    const reason = window.prompt("Enter reversal reason (transaction is kept in audit trail):");
    if (!reason || reason.trim().length < 3) return;
    await reverseMockPayment(feeId, paymentId, reason.trim());
    onNotify?.("Payment reversed and remaining balance updated.");
    await loadData();
    setLedgerRow(null);
  };

  const handleExportCsv = () => {
    downloadCsv(
      "hostelflow_student_fee_ledger.csv",
      ["Student ID", "Name", "Department", "Year", "Room", "Hostel", "Total Fee", "Paid", "Pending", "Due Date", "Status"],
      ledger.items.map((r) => [
        r.studentId,
        r.studentName,
        r.department,
        r.year,
        r.roomNumber,
        r.hostelName,
        r.totalAmount,
        r.paidAmount,
        r.balanceAmount,
        r.dueDate,
        r.status,
      ])
    );
    onNotify?.("Exported current ledger page to CSV.");
  };

  // ==================== STUDENT PRIVATE PORTAL ====================
  if (role === "STUDENT") {
    return (
      <div className="space-y-5">
        {ownFee?.actionRestricted && (
          <div className="rounded-[10px] bg-hf-dangerBg border border-red-300 text-hf-danger px-4 py-3 text-[13px] flex items-center gap-2">
            <AlertCircle size={18} />
            <span>
              <strong>Action Notice:</strong> {ownFee.restrictionReason}
            </span>
          </div>
        )}

        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <KpiCard
            label="Total Assigned Fees"
            value={formatINR(ownFee?.totalAmount || 0, 2)}
            meta={ownFee ? `${ownFee.hostelName} · Room ${ownFee.roomNumber}` : "-"}
          />
          <KpiCard
            label="Amount Already Paid"
            value={formatINR(ownFee?.paidAmount || 0, 2)}
            meta="Confirmed transactions"
            metaTone="positive"
          />
          <KpiCard
            label="Remaining Pending"
            value={formatINR(ownFee?.balanceAmount || 0, 2)}
            meta={<StatusBadge status={ownFee?.status || "PENDING"} />}
          />
          <KpiCard
            label="Upcoming Due Date"
            value={ownFee?.balanceAmount > 0 ? formatDate(ownFee.dueDate) : "All Settled"}
            meta={ownFee?.billingPeriodLabel || "-"}
            metaTone={ownFee?.isOverdue ? "danger" : "default"}
          />
        </section>

        <section className="grid grid-cols-1 min-[1440px]:grid-cols-[minmax(0,1fr)_308px] 2xl:grid-cols-[minmax(0,1fr)_328px] gap-4 items-start">
          <div className="space-y-4">
            <div className="hf-card p-5">
              <h2 className="text-[16px] font-semibold text-hf-text mb-3">
                Fee Breakdown — {ownFee?.billingPeriodLabel}
              </h2>
              <div className="divide-y divide-slate-100 text-[13.5px]">
                {(ownFee?.items || []).map((it, idx) => (
                  <div key={idx} className="flex justify-between py-2.5">
                    <span className="text-hf-secondary">{it.label}</span>
                    <span className="font-semibold tabular-nums">{formatINR(it.amount, 2)}</span>
                  </div>
                ))}
                <div className="flex justify-between py-3 font-bold text-hf-text">
                  <span>Total Assigned Fee</span>
                  <span className="tabular-nums">{formatINR(ownFee?.totalAmount || 0, 2)}</span>
                </div>
              </div>
            </div>

            <div className="hf-card overflow-hidden">
              <div className="px-5 py-4 border-b border-hf-border">
                <h2 className="text-[16px] font-semibold text-hf-text">My Payment History</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse min-w-[520px]">
                  <thead>
                    <tr>
                      <th className="hf-table-th pl-5">Date</th>
                      <th className="hf-table-th">Mode / Reference</th>
                      <th className="hf-table-th text-right">Paid Amount</th>
                      <th className="hf-table-th">Status</th>
                      <th className="hf-table-th pr-5">Receipt</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {!ownFee?.payments?.length ? (
                      <tr>
                        <td colSpan={5} className="py-10 text-center text-hf-secondary">
                          No payments recorded yet.
                        </td>
                      </tr>
                    ) : (
                      ownFee.payments.map((p) => (
                        <tr key={p.id} className="h-[54px]">
                          <td className="hf-table-td pl-5">{formatDate(p.paymentDate)}</td>
                          <td className="hf-table-td">
                            <div>{String(p.paymentMode).replace("_", " ")}</div>
                            <div className="text-[11px] text-hf-muted">{p.transactionRef}</div>
                          </td>
                          <td className="hf-table-td text-right font-semibold text-hf-success tabular-nums">
                            {formatINR(p.amount, 2)}
                          </td>
                          <td className="hf-table-td">
                            <StatusBadge status={p.status} />
                          </td>
                          <td className="hf-table-td pr-5">
                            <button
                              type="button"
                              onClick={() => setActiveReceipt(p)}
                              className="h-8 px-3 rounded-[6px] border border-hf-border bg-white text-[12px] font-semibold hover:border-hf-primary hover:text-hf-primary"
                            >
                              View Receipt
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <ReceiptPreviewPanel receipt={activeReceipt} />
        </section>
      </div>
    );
  }

  // ==================== WARDEN RESTRICTED VIEW ====================
  if (role === "WARDEN") {
    const hName = meta.hostels.find((h) => h.id === assignedHostelId)?.name || "Assigned Hostel";
    return (
      <div className="space-y-5">
        <div className="rounded-[10px] bg-[#EFF6FF] border border-[#BFDBFE] text-hf-navy px-4 py-3 text-[13px] flex items-start gap-2.5">
          <Shield size={18} className="mt-0.5 shrink-0" />
          <span>
            <strong>{hName} — Restricted Warden View:</strong> You can monitor assigned hostel fee
            status, due dates, and restriction flags only. Fee configuration, payment recording,
            reversals, and unrestricted financial reports are restricted to Admin.
          </span>
        </div>

        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <KpiCard label="Assigned Students" value={summary?.totalStudents || 0} meta={hName} />
          <KpiCard
            label="Fully Paid"
            value={summary?.fullyPaidStudents || 0}
            meta={`${summary?.completionPercentage || 0}% completed`}
            metaTone="positive"
          />
          <KpiCard
            label="Partially Paid / Unpaid"
            value={(summary?.partiallyPaidStudents || 0) + (summary?.unpaidStudents || 0)}
            meta={`${summary?.partiallyPaidStudents || 0} partial · ${summary?.unpaidStudents || 0} unpaid`}
            metaTone="warning"
          />
          <KpiCard
            label="Overdue Students"
            value={summary?.overdueStudents || 0}
            meta="Follow up for pending dues"
            metaTone="danger"
          />
        </section>

        <div className="flex flex-wrap gap-2">
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="hf-input"
          >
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
    <div className="space-y-5">
      <FeeDashboardStats
        summary={summary}
        onOpenGenerate={() => setGenOpen(true)}
        onOpenRecordPayment={() => {
          setPayTarget(ledger.items.find((r) => r.balanceAmount > 0) || null);
          setPayModalOpen(true);
        }}
        onOpenStructures={() => setStructOpen(true)}
      />

      {/* Filter Toolbar matching Reference Screenshot 2 */}
      <section className="flex flex-wrap xl:flex-nowrap items-center justify-between gap-2 no-print">
        <div className="flex flex-wrap xl:flex-nowrap items-center gap-2 min-w-0 flex-1">
          <select
            value={periodCode}
            onChange={(e) => {
              setPeriodCode(e.target.value);
              setPage(1);
            }}
            className="hf-input !h-[40px] !px-2.5 !text-[12.5px] min-w-0 xl:flex-1 max-w-[185px]"
          >
            {meta.billingPeriods.map((p) => (
              <option key={p.code} value={p.code}>
                Month: {p.label}
              </option>
            ))}
          </select>
          <select
            value={hostelId}
            onChange={(e) => {
              setHostelId(e.target.value);
              setPage(1);
            }}
            className="hf-input !h-[40px] !px-2.5 !text-[12.5px] min-w-0 xl:flex-1 max-w-[190px]"
          >
            <option value="">Hostel: All</option>
            {meta.hostels.map((h) => (
              <option key={h.id} value={h.id}>
                {h.name}
              </option>
            ))}
          </select>
          <select
            value={department}
            onChange={(e) => {
              setDepartment(e.target.value);
              setPage(1);
            }}
            className="hf-input !h-[40px] !px-2.5 !text-[12.5px] min-w-0 xl:flex-1 max-w-[130px]"
          >
            <option value="">Dept: All</option>
            {meta.departments.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
          <select
            value={year}
            onChange={(e) => {
              setYear(e.target.value);
              setPage(1);
            }}
            className="hf-input !h-[40px] !px-2.5 !text-[12.5px] min-w-0 xl:flex-1 max-w-[125px]"
          >
            <option value="">Year: All</option>
            {meta.years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="hf-input !h-[40px] !px-2.5 !text-[12.5px] min-w-0 xl:flex-1 max-w-[160px]"
          >
            <option value="">Status: All Statuses</option>
            <option value="PAID">Paid</option>
            <option value="PARTIALLY_PAID">Partially Paid</option>
            <option value="PENDING">Pending</option>
            <option value="OVERDUE">Overdue</option>
            <option value="UNPAID">Unpaid (All)</option>
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="hf-input !h-[40px] !px-2.5 !text-[12.5px] min-w-0 xl:flex-1 max-w-[170px]"
          >
            <option value="pending_desc">Sort: Highest Pending</option>
            <option value="pending_asc">Sort: Lowest Pending</option>
            <option value="due_asc">Sort: Due Date</option>
            <option value="name_asc">Sort: Name (A–Z)</option>
            <option value="id_asc">Sort: Student ID</option>
          </select>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="hf-btn-secondary !h-[40px] !px-3.5 !text-[13px] shrink-0"
        >
          <Download size={16} />
          Export
        </button>
      </section>

      {/* Main Split: Student Fee Ledger + Printable Payment Receipt Panel */}
      <section className="grid grid-cols-1 min-[1440px]:grid-cols-[minmax(0,1fr)_292px] 2xl:grid-cols-[minmax(0,1fr)_324px] gap-4 items-start">
        <StudentFeeTable
          items={ledger.items}
          total={ledger.total}
          page={ledger.page}
          pageSize={ledger.pageSize}
          totalPages={ledger.totalPages}
          loading={loading}
          onPageChange={setPage}
          onRecordPayment={(row) => {
            setPayTarget(row);
            setPayModalOpen(true);
          }}
          onPreviewReceipt={(rcpt) => setActiveReceipt(rcpt)}
          onViewLedger={(row) => setLedgerRow(row)}
        />
        <ReceiptPreviewPanel receipt={activeReceipt} />
      </section>

      {/* Modals */}
      <GenerateFeesModal
        open={genOpen}
        onClose={() => setGenOpen(false)}
        hostels={meta.hostels}
        years={meta.years}
        onNotify={onNotify}
      />
      <RecordPaymentModal
        open={payModalOpen}
        onClose={() => setPayModalOpen(false)}
        feeRow={payTarget}
        onSuccess={handlePaymentSuccess}
      />
      <StudentLedgerModal
        open={Boolean(ledgerRow)}
        onClose={() => setLedgerRow(null)}
        feeRow={ledgerRow}
        onReversePayment={handleReversePayment}
        onPreviewReceipt={(rcpt) => setActiveReceipt(rcpt)}
      />
      <FeeStructuresDrawer
        open={structOpen}
        onClose={() => setStructOpen(false)}
        onNotify={onNotify}
      />
    </div>
  );
}
