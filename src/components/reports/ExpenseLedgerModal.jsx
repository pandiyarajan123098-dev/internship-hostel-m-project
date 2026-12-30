import React, { useEffect, useState } from 'react';
import Modal from '../fees/Modal';
import StatusBadge from '../fees/StatusBadge';
import {
  addExpense,
  fetchExpenses,
  getExpenseCategoriesList,
  reverseExpense,
} from '../../services/reportService';
import { formatDate, formatINR } from '../../utils/feeFormat';

export default function ExpenseLedgerModal({ open, onClose, onChanged }) {
  const [expenses, setExpenses] = useState([]);
  const [form, setForm] = useState({
    category: 'Maintenance',
    description: '',
    vendor: '',
    date: '2026-12-28',
    mode: 'BANK_TRANSFER',
    ref: '',
    amount: '',
  });

  const load = async () => setExpenses(await fetchExpenses());

  useEffect(() => {
    if (open) load();
  }, [open]);

  const handleAdd = async (e) => {
    e.preventDefault();
    await addExpense({ ...form, hostelId: '' });
    setForm({ ...form, description: '', vendor: '', ref: '', amount: '' });
    await load();
    onChanged?.('Expense recorded.');
  };

  const handleReverse = async (id) => {
    const reason = window.prompt('Enter reversal reason (audit record preserved):');
    if (!reason || reason.trim().length < 3) return;
    await reverseExpense(id, reason.trim());
    await load();
    onChanged?.('Expense reversed.');
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title="Expense Ledger"
      subtitle="Add and manage saved operational expenses used in Net Income calculations"
      footer={
        <button type="button" onClick={onClose} className="btn btn-ta-outline">
          Done
        </button>
      }
    >
      <form onSubmit={handleAdd} className="rounded-3 border bg-light p-3">
        <div className="row g-2">
          <div className="col-sm-4">
            <select className="form-select" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {getExpenseCategoriesList().map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div className="col-sm-4">
            <input required type="number" step="0.01" min="1" className="form-control hf-tabular" placeholder="Amount (₹)" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
          </div>
          <div className="col-sm-4">
            <input required type="date" className="form-control" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          </div>
          <div className="col-sm-8">
            <input required className="form-control" placeholder="Expense description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="col-sm-4">
            <input className="form-control" placeholder="Vendor / Ref" value={form.vendor} onChange={(e) => setForm({ ...form, vendor: e.target.value })} />
          </div>
          <div className="col-12 d-flex justify-content-end mt-2">
            <button type="submit" className="btn btn-sm btn-ta-primary px-3">Add Expense Record</button>
          </div>
        </div>
      </form>

      <div className="ta-table-wrap">
        <table className="table ta-table hf-fee-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Category</th>
              <th>Description</th>
              <th className="text-end">Amount</th>
              <th>Status</th>
              <th className="text-end">Action</th>
            </tr>
          </thead>
          <tbody>
            {expenses.map((ex) => (
              <tr key={ex.id}>
                <td className="text-nowrap">{formatDate(ex.date)}</td>
                <td>{ex.category}</td>
                <td>
                  <div className="fw-medium">{ex.description}</div>
                  <div className="text-muted" style={{ fontSize: '0.7rem' }}>{ex.vendor || '-'} · {ex.ref || ex.mode}</div>
                </td>
                <td className="text-end fw-semibold ta-tabular text-nowrap">{formatINR(ex.amount, 2)}</td>
                <td><StatusBadge status={ex.status} /></td>
                <td className="text-end">
                  {ex.status === 'ACTIVE' && (
                    <button type="button" onClick={() => handleReverse(ex.id)} className="btn btn-sm btn-ta-outline text-danger py-1 px-2" style={{ fontSize: '0.75rem' }}>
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
