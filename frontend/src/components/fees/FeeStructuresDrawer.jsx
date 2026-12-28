import React, { useEffect, useState } from "react";
import Modal from "../common/Modal.jsx";
import { fetchFeeTypesAndStructures, saveFeeStructure } from "../../services/feeService.js";
import { formatDate, formatINR } from "../../utils/format.js";

export default function FeeStructuresDrawer({ open, onClose, onNotify }) {
  const [types, setTypes] = useState([]);
  const [structures, setStructures] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    name: "",
    feeTypeId: "ft-rent",
    roomType: "",
    frequency: "MONTHLY",
    amount: "",
    dueDay: 10,
    effectiveFrom: "2027-01-01",
  });

  const load = async () => {
    const res = await fetchFeeTypesAndStructures();
    setTypes(res.types);
    setStructures(res.structures);
  };

  useEffect(() => {
    if (open) load();
  }, [open]);

  const startEdit = (s) => {
    setEditing(s.id);
    setForm({
      name: s.name,
      feeTypeId: s.feeTypeId,
      roomType: s.roomType || "",
      frequency: s.frequency,
      amount: String(s.amount),
      dueDay: s.dueDay,
      effectiveFrom: s.effectiveFrom,
    });
  };

  const resetForm = () => {
    setEditing(null);
    setForm({
      name: "",
      feeTypeId: types[0]?.id || "ft-rent",
      roomType: "",
      frequency: "MONTHLY",
      amount: "",
      dueDay: 10,
      effectiveFrom: "2027-01-01",
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    await saveFeeStructure(form, editing);
    onNotify?.(
      editing
        ? "Fee structure updated for future billing only. Previously generated records are unchanged."
        : "Fee structure created."
    );
    resetForm();
    load();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title="Fee Structure Configuration"
      subtitle="Configure rent, mess, security deposit, maintenance & billing frequencies"
      footer={
        <button type="button" onClick={onClose} className="hf-btn-secondary">
          Done
        </button>
      }
    >
      <div className="rounded-[10px] bg-[#EFF6FF] border border-[#BFDBFE] text-hf-navy p-3 text-[12.5px]">
        <strong>Historical Integrity:</strong> Editing a future fee structure never modifies
        previously generated student fee charges.
      </div>

      <form onSubmit={handleSave} className="hf-card p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <input
          required
          placeholder="Structure name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="hf-input sm:col-span-2"
        />
        <input
          required
          type="number"
          min="1"
          step="0.01"
          placeholder="Amount (₹)"
          value={form.amount}
          onChange={(e) => setForm({ ...form, amount: e.target.value })}
          className="hf-input tabular-nums"
        />
        <select
          value={form.feeTypeId}
          onChange={(e) => setForm({ ...form, feeTypeId: e.target.value })}
          className="hf-input"
        >
          {types.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
        <select
          value={form.frequency}
          onChange={(e) => setForm({ ...form, frequency: e.target.value })}
          className="hf-input"
        >
          <option value="MONTHLY">Monthly</option>
          <option value="QUARTERLY">Quarterly</option>
          <option value="SEMESTER">Semester</option>
          <option value="YEARLY">Yearly</option>
          <option value="ONE_TIME">One-Time</option>
        </select>
        <input
          type="date"
          value={form.effectiveFrom}
          onChange={(e) => setForm({ ...form, effectiveFrom: e.target.value })}
          className="hf-input"
        />
        <div className="sm:col-span-3 flex justify-end gap-2">
          {editing && (
            <button type="button" onClick={resetForm} className="hf-btn-secondary !h-9">
              Cancel Edit
            </button>
          )}
          <button type="submit" className="hf-btn-primary !h-9">
            {editing ? "Update Future Structure" : "Add Fee Structure"}
          </button>
        </div>
      </form>

      <div className="hf-card overflow-x-auto">
        <table className="w-full border-collapse min-w-[580px]">
          <thead>
            <tr>
              <th className="hf-table-th">Name</th>
              <th className="hf-table-th">Type</th>
              <th className="hf-table-th">Frequency</th>
              <th className="hf-table-th text-right">Amount</th>
              <th className="hf-table-th">Effective</th>
              <th className="hf-table-th">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {structures.map((s) => (
              <tr key={s.id}>
                <td className="hf-table-td">
                  <div className="font-semibold">{s.name}</div>
                  <div className="text-[11px] text-hf-muted">
                    v{s.version} · {s.roomType || "All room types"}
                  </div>
                </td>
                <td className="hf-table-td">{s.feeTypeName}</td>
                <td className="hf-table-td">{s.frequency}</td>
                <td className="hf-table-td text-right font-bold tabular-nums">
                  {formatINR(s.amount, 2)}
                </td>
                <td className="hf-table-td">{formatDate(s.effectiveFrom)}</td>
                <td className="hf-table-td">
                  <button
                    type="button"
                    onClick={() => startEdit(s)}
                    className="h-7 px-2.5 rounded-[6px] border border-hf-border bg-white text-[12px] font-semibold hover:border-hf-primary"
                  >
                    Edit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Modal>
  );
}
