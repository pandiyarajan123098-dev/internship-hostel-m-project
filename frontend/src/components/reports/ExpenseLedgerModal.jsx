import React, { useEffect, useState } from "react";
import Modal from "../common/Modal.jsx";
import StatusBadge from "../common/StatusBadge.jsx";
import {
  addExpense,
  fetchExpenses,
  getExpenseCategoriesList,
  reverseExpense,
} from "../../services/reportService.js";
import { formatDate, formatINR } from "../../utils/format.js";

export default function ExpenseLedgerModal({ open, onClose, onChanged }) {
  const [expenses, setExpenses] = useState([]);
  const [form, setForm] = useState({
    category: "Maintenance",
    description: "",
    vendor: "",
    date: "2026-12-28",
    mode: "BANK_TRANSFER",
    ref: "",
    amount: "",
  });

  const load = async () => setExpenses(await fetchExpenses());

  useEffect(() => {
    if (open) load();
  }, [open]);

  const handleAdd = async (e) => {
    e.preventDefault();
    await addExpense({ ...form, hostelId: "" });
    setForm({ ...form, description: "", vendor: "", ref: "", amount: "" });
    await load();
    onChanged?.("Expense recorded.");
  };

  const handleReverse = async (id) => {
    const reason = window.prompt("Enter reversal reason (audit record preserved):");
    if (!reason || reason.trim().length < 3) return;
    await reverseExpense(id, reason.trim());
    await load();
    onChanged?.("Expense reversed.");
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title="Expense Ledger"
      subtitle="Add and manage saved operational expenses used in Net Income calculations"
      footer={
        <button type="button" onClick={onClose} className="hf-btn-secondary">
          Done
        </button>
      }
    >
      <form onSubmit={handleAdd} className="hf-card p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <select
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value })}
          className="hf-input"
        >
          {getExpenseCategoriesList().map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <input
          required
          type="number"
          step="0.01"
          min="1"
          placeholder="Amount (₹)"
          value={form.amount}
          onChange={(e) => setForm({ ...form, amount: e.target.value })}
          className="hf-input tabular-nums"
        />
        <input
          required
          type="date"
          value={form.date}
          onChange={(e) => setForm({ ...form, date: e.target.value })}
          className="hf-input"
        />
        <input
          required
          placeholder="Expense description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="hf-input sm:col-span-2"
        />
        <input
          placeholder="Vendor / Ref"
          value={form.vendor}
          onChange={(e) => setForm({ ...form, vendor: e.target.value })}
          className="hf-input"
        />
        <div className="sm:col-span-3 flex justify-end">
          <button type="submit" className="hf-btn-primary !h-9">
            Add Expense Record
          </button>
        </div>
      </form>

      <div className="hf-card overflow-x-auto">
        <table className="w-full border-collapse min-w-[600px]">
          <thead>
            <tr>
              <th className="hf-table-th">Date</th>
              <th className="hf-table-th">Category</th>
              <th className="hf-table-th">Description</th>
              <th className="hf-table-th text-right">Amount</th>
              <th className="hf-table-th">Status</th>
              <th className="hf-table-th">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {expenses.map((ex) => (
              <tr key={ex.id}>
                <td className="hf-table-td whitespace-nowrap">{formatDate(ex.date)}</td>
                <td className="hf-table-td">{ex.category}</td>
                <td className="hf-table-td">
                  <div className="font-medium">{ex.description}</div>
                  <div className="text-[11px] text-hf-muted">
                    {ex.vendor || "-"} · {ex.ref || ex.mode}
                  </div>
                </td>
                <td className="hf-table-td text-right font-semibold tabular-nums">
                  {formatINR(ex.amount, 2)}
                </td>
                <td className="hf-table-td">
                  <StatusBadge status={ex.status} />
                </td>
                <td className="hf-table-td">
                  {ex.status === "ACTIVE" && (
                    <button
                      type="button"
                      onClick={() => handleReverse(ex.id)}
                      className="h-7 px-2.5 rounded-[6px] border border-hf-border bg-white text-[12px] font-semibold text-hf-danger hover:bg-hf-dangerBg"
                    >
                      Reverse
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Modal>
  );
}
