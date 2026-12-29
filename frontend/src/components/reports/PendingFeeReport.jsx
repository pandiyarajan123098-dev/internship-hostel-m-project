import React from "react";
import StatusBadge from "../common/StatusBadge.jsx";
import { formatDate, formatINR, getInitials } from "../../utils/format.js";

export default function PendingFeeReport({
  items = [],
  total = 0,
  totalPendingAmount = 0,
  page = 1,
  totalPages = 1,
  statusFilter = "",
  onStatusChange,
  onPageChange,
}) {
  return (
    <div className="hf-card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-hf-border">
        <div>
          <h2 className="text-[16px] font-semibold text-hf-text">Pending Fee Report</h2>
          <p className="text-[12.5px] text-hf-secondary mt-0.5 tabular-nums">
            {total.toLocaleString("en-IN")} student(s) with pending dues · Total:{" "}
            <strong className="text-hf-danger">{formatINR(totalPendingAmount)}</strong>
          </p>
        </div>
        <select
          value={statusFilter}
          onChange={(e) => onStatusChange(e.target.value)}
          className="hf-input !h-9 !text-[12.5px] no-print"
        >
          <option value="">All Pending</option>
          <option value="OVERDUE">Overdue Only</option>
          <option value="PARTIALLY_PAID">Partially Paid</option>
          <option value="PENDING">Pending (Not Due)</option>
        </select>
      </div>

      <div className="w-full overflow-x-auto lg:overflow-x-visible">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              <th className="hf-table-th pl-5">Student</th>
              <th className="hf-table-th">Room / Hostel</th>
              <th className="hf-table-th">Billing Period</th>
              <th className="hf-table-th text-right">Total</th>
              <th className="hf-table-th text-right">Paid</th>
              <th className="hf-table-th text-right">Pending</th>
              <th className="hf-table-th">Due Date</th>
              <th className="hf-table-th pr-5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-10 text-center text-hf-secondary">
                  No pending fee balances found.
                </td>
              </tr>
            ) : (
              items.map((r) => (
                <tr key={r.id} className="h-[60px] hover:bg-[#F8FAFC]">
                  <td className="hf-table-td pl-5 whitespace-nowrap">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-[#E8F0FE] text-hf-navy text-[11px] font-bold flex items-center justify-center shrink-0">
                        {getInitials(r.studentName)}
                      </div>
                      <div>
                        <div className="font-semibold text-hf-text leading-tight whitespace-nowrap">{r.studentName}</div>
                        <div className="text-[11px] text-hf-muted leading-tight mt-0.5 whitespace-nowrap">{r.studentId}</div>
                      </div>
                    </div>
                  </td>
                  <td className="hf-table-td whitespace-nowrap">
                    <div className="leading-tight">{r.roomNumber}</div>
                    <div className="text-[11px] text-hf-muted leading-tight mt-0.5">{r.hostelName.split(" ")[0]}</div>
                  </td>
                  <td className="hf-table-td whitespace-nowrap">{r.billingPeriodLabel}</td>
                  <td className="hf-table-td text-right tabular-nums whitespace-nowrap">{formatINR(r.totalAmount)}</td>
                  <td className="hf-table-td text-right tabular-nums whitespace-nowrap text-hf-success font-medium">
                    {formatINR(r.paidAmount)}
                  </td>
                  <td className="hf-table-td text-right tabular-nums whitespace-nowrap text-hf-danger font-bold">
                    {formatINR(r.balanceAmount)}
                  </td>
                  <td className="hf-table-td whitespace-nowrap">{formatDate(r.dueDate)}</td>
                  <td className="hf-table-td pr-5 whitespace-nowrap">
                    <StatusBadge status={r.status} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between px-5 py-3 border-t border-hf-border text-[12.5px] text-hf-secondary no-print">
        <span>
          Page {page} of {totalPages}
        </span>
        <div className="flex gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            className="hf-btn-secondary !h-8 !px-3 !text-[12px]"
          >
            Previous
          </button>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            className="hf-btn-secondary !h-8 !px-3 !text-[12px]"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
