import React, { useEffect, useState } from 'react';
import Modal from './Modal';
import { fetchFeeTypesAndStructures, saveFeeStructure } from '../../services/feeService';
import { formatDate, formatINR } from '../../utils/feeFormat';

export default function FeeStructuresModal({ open, onClose, onNotify }) {
  const [types, setTypes] = useState([]);
  const [structures, setStructures] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    name: '',
    feeTypeId: 'ft-rent',
    roomType: '',
    frequency: 'MONTHLY',
    amount: '',
    dueDay: 10,
    effectiveFrom: '2027-01-01',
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
      roomType: s.roomType || '',
      frequency: s.frequency,
      amount: String(s.amount),
      dueDay: s.dueDay,
      effectiveFrom: s.effectiveFrom,
    });
  };

  const resetForm = () => {
    setEditing(null);
    setForm({
      name: '',
      feeTypeId: types[0]?.id || 'ft-rent',
      roomType: '',
      frequency: 'MONTHLY',
      amount: '',
      dueDay: 10,
      effectiveFrom: '2027-01-01',
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    await saveFeeStructure(form, editing);
    onNotify?.(
      editing
        ? 'Fee structure updated for future billing only. Previously generated records remain unchanged.'
        : 'Fee structure created.'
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
        <button type="button" onClick={onClose} className="btn btn-ta-outline">
          Done
        </button>
      }
    >
      <div className="hf-banner-info">
        <strong>Historical Integrity:</strong> Editing a future fee structure never modifies
        previously generated student fee charges.
      </div>

      <form onSubmit={handleSave} className="rounded-3 border bg-light p-3">
        <div className="row g-2">
          <div className="col-sm-8">
            <input
              required
              className="form-control"
              placeholder="Structure name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div className="col-sm-4">
            <input
              required
              type="number"
              min="1"
              step="0.01"
              className="form-control hf-tabular"
              placeholder="Amount (₹)"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
            />
          </div>
          <div className="col-sm-4">
            <select
              className="form-select"
              value={form.feeTypeId}
              onChange={(e) => setForm({ ...form, feeTypeId: e.target.value })}
            >
              {types.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
          <div className="col-sm-4">
            <select
              className="form-select"
              value={form.frequency}
              onChange={(e) => setForm({ ...form, frequency: e.target.value })}
            >
              <option value="MONTHLY">Monthly</option>
              <option value="QUARTERLY">Quarterly</option>
              <option value="SEMESTER">Semester</option>
              <option value="YEARLY">Yearly</option>
              <option value="ONE_TIME">One-Time</option>
            </select>
          </div>
          <div className="col-sm-4">
            <input
              type="date"
              className="form-control"
              value={form.effectiveFrom}
              onChange={(e) => setForm({ ...form, effectiveFrom: e.target.value })}
            />
          </div>
          <div className="col-12 d-flex justify-content-end gap-2 mt-2">
            {editing && (
              <button type="button" onClick={resetForm} className="btn btn-sm btn-ta-outline">
                Cancel Edit
              </button>
            )}
            <button type="submit" className="btn btn-sm btn-ta-primary px-3">
              {editing ? 'Update Future Structure' : 'Add Fee Structure'}
            </button>
          </div>
        </div>
      </form>

      <div className="ta-table-wrap">
        <table className="table ta-table hf-fee-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Type</th>
              <th>Frequency</th>
              <th className="text-end">Amount</th>
              <th>Effective</th>
              <th className="text-end">Action</th>
            </tr>
          </thead>
          <tbody>
            {structures.map((s) => (
              <tr key={s.id}>
                <td>
                  <div className="fw-semibold">{s.name}</div>
                  <div className="text-muted" style={{ fontSize: '0.7rem' }}>
                    v{s.version} · {s.roomType || 'All room types'}
                  </div>
                </td>
                <td>{s.feeTypeName}</td>
                <td>{s.frequency}</td>
                <td className="text-end fw-bold ta-tabular">{formatINR(s.amount, 2)}</td>
                <td className="text-nowrap">{formatDate(s.effectiveFrom)}</td>
                <td className="text-end">
                  <button type="button" onClick={() => startEdit(s)} className="btn btn-sm btn-ta-outline py-1 px-2" style={{ fontSize: '0.75rem' }}>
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
