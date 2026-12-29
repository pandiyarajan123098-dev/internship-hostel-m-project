import React from "react";
import { Eye, ReceiptText } from "lucide-react";
import StatusBadge from "../common/StatusBadge.jsx";
import { formatDate, formatINR, getInitials } from "../../utils/format.js";

export default function StudentFeeTable({
  items = [],
  total = 0,
  page = 1,
  pageSize = 10,
  totalPages = 1,
  loading = false,
  onPageChange,
  onRecordPayment,
  onPreviewReceipt,
  onViewLedger,
  readOnlyWarden = false,
}) {
  const start = total ? (page - 1) * pageSize + 1 : 0;
  const end = Math.min(total, page * pageSize);

  return (
    <div className="hf-card overflow-hidden">
      <div className="flex items-center justify-between px-4 2xl:px-5 py-4 border-b border-hf-border">
        <div>
          <h2 className="text-[16px] font-semibold text-hf-text">
            {readOnlyWarden ? "Assigned Hostel Fee Status" : "Student Fee Ledger"}
          </h2>
          <p className="text-[12.5px] text-hf-secondary mt-0.5">
            Showing {start}–{end} of {total.toLocaleString("en-IN")} students
          </p>
        </div>
      </div>

      <div className="w-full overflow-x-auto lg:overflow-x-visible">
        <table className="w-full border-collapse table-auto">
          <thead>
            <tr>
              <th className="hf-table-th pl-4 pr-2 2xl:px-3">Student ID &amp; Name</th>
              <th className="hf-table-th px-2 2xl:px-3">Dept / Year</th>
              <th className="hf-table-th px-2 2xl:px-3">Room / Hostel</th>
              {!readOnlyWarden && <th className="hf-table-th px-2 2xl:px-3 text-right">Total Fee</th>}
              {!readOnlyWarden && <th className="hf-table-th px-2 2xl:px-3 text-right">Paid Amount</th>}
              <th className="hf-table-th px-2 2xl:px-3 text-right">Pending</th>
              <th className="hf-table-th px-2 2xl:px-3">Due Date</th>
              <th className="hf-table-th px-2 2xl:px-3">Status</th>
              <th className="hf-table-th pl-2 pr-4 2xl:px-3">{readOnlyWarden ? "Restriction" : "Actions"}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={readOnlyWarden ? 7 : 9} className="py-12 text-center text-hf-secondary">
                  Loading student fee records…
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={readOnlyWarden ? 7 : 9} className="py-12 text-center text-hf-secondary">
                  No student fee records match your filters.
                </td>
              </tr>
            ) : (
              items.map((r) => (
                <tr key={r.id} className="h-[60px] hover:bg-[#F8FAFC] transition-colors">
                  <td className="hf-table-td pl-4 pr-2 2xl:px-3">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-[#E8F0FE] text-hf-navy text-[11px] font-bold flex items-center justify-center shrink-0">
                        {getInitials(r.studentName)}
                      </div>
                      <div className="min-w-0">
                        <div className="font-semibold text-hf-text leading-tight whitespace-nowrap">
                          {r.studentName}
                        </div>
                        <div className="text-[11px] text-hf-muted leading-tight mt-0.5 whitespace-nowrap">
                          {r.studentId}
                          {r.actionRestricted && !readOnlyWarden && (
                            <span className="ml-1 text-hf-danger font-semibold">· Restricted</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="hf-table-td px-2 2xl:px-3 whitespace-nowrap">
                    <div className="leading-tight">{r.department}</div>
                    <div className="text-[11px] text-hf-muted leading-tight mt-0.5">{r.year}</div>
                  </td>
                  <td className="hf-table-td px-2 2xl:px-3 whitespace-nowrap">
                    <div className="leading-tight">{r.roomNumber}</div>
                    <div className="text-[11px] text-hf-muted leading-tight mt-0.5">{r.hostelName.split(" ")[0]}</div>
                  </td>
                  {!readOnlyWarden && (
                    <td className="hf-table-td px-2 2xl:px-3 text-right tabular-nums whitespace-nowrap text-[12.5px] 2xl:text-[13px]">
                      {formatINR(r.totalAmount, 2)}
                    </td>
                  )}
                  {!readOnlyWarden && (
                    <td className="hf-table-td px-2 2xl:px-3 text-right tabular-nums whitespace-nowrap text-[12.5px] 2xl:text-[13px] font-semibold text-hf-success">
                      {formatINR(r.paidAmount, 2)}
                    </td>
                  )}
                  <td
                    className={`hf-table-td px-2 2xl:px-3 text-right tabular-nums whitespace-nowrap text-[12.5px] 2xl:text-[13px] font-bold ${
                      r.balanceAmount > 0 ? "text-hf-danger" : "text-hf-muted"
                    }`}
                  >
                    {formatINR(r.balanceAmount, 2)}
                  </td>
                  <td className="hf-table-td px-2 2xl:px-3 whitespace-nowrap text-[12.5px] 2xl:text-[13px]">
                    {formatDate(r.dueDate)}
                  </td>
                  <td className="hf-table-td px-2 2xl:px-3 whitespace-nowrap">
                    <StatusBadge status={r.status} />
                  </td>
                  <td className="hf-table-td pl-2 pr-4 2xl:px-3 whitespace-nowrap">
                    {readOnlyWarden ? (
                      r.actionRestricted ? (
                        <div>
                          <StatusBadge status="RESTRICTED" />
                          <div className="text-[11px] text-hf-muted mt-0.5 max-w-[160px] truncate">
                            {r.restrictionReason}
                          </div>
                        </div>
                      ) : (
                        <span className="text-[12px] text-hf-muted">None</span>
                      )
                    ) : (
                      <div className="flex items-center gap-1.5 no-print">
                        {r.balanceAmount > 0 && (
                          <button
                            type="button"
                            onClick={() => onRecordPayment?.(r)}
                            className="h-[30px] px-2 rounded-[6px] border border-hf-border bg-white hover:border-hf-primary hover:text-hf-primary text-[11.5px] font-semibold text-hf-text transition-colors whitespace-nowrap shrink-0"
                          >
                            Record Payment
                          </button>
                        )}
                        {r.payments?.length > 0 && (
                          <button
                            type="button"
                            title="Preview receipt"
                            onClick={() => onPreviewReceipt?.(r.payments[0])}
                            className="w-[30px] h-[30px] shrink-0 rounded-[6px] border border-hf-border bg-white hover:border-hf-primary hover:text-hf-primary flex items-center justify-center text-hf-secondary"
                          >
                            <ReceiptText size={14} />
                          </button>
                        )}
                        <button
                          type="button"
                          title="View student ledger"
                          onClick={() => onViewLedger?.(r)}
                          className="w-[30px] h-[30px] shrink-0 rounded-[6px] border border-hf-border bg-white hover:border-hf-primary hover:text-hf-primary flex items-center justify-center text-hf-secondary"
                        >
                          <Eye size={14} />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between px-4 2xl:px-5 py-3.5 border-t border-hf-border text-[13px] text-hf-secondary no-print">
        <span>
          Page {page} of {totalPages}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            className="hf-btn-secondary !h-8 !px-3 !text-[12.5px]"
          >
            Previous
          </button>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            className="hf-btn-secondary !h-8 !px-3 !text-[12.5px]"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
