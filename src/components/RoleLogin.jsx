import React, { useState } from 'react';
import { ShieldCheck, GraduationCap, UserCog, UtensilsCrossed } from 'lucide-react';
import { SAMPLE_USERS } from '../data/foodData';

export default function RoleLogin({ onLogin }) {
  const [username, setUsername] = useState('manager');
  const [password, setPassword] = useState('manager123');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const matched = SAMPLE_USERS.find(
      (u) => u.username.toLowerCase() === username.trim().toLowerCase() && u.password === password
    );
    if (!matched) {
      setError('Invalid credentials. Use the demo Admin, Manager, or Student buttons below.');
      return;
    }
    setError('');
    onLogin(matched);
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center p-3" style={{ backgroundColor: '#f9fafb' }}>
      <div className="ta-card shadow-sm p-4 p-sm-5" style={{ maxWidth: '440px', width: '100%' }}>
        <div className="d-flex align-items-center gap-3 mb-4">
          <div className="ta-brand-badge" style={{ width: '40px', height: '40px' }}>
            <UtensilsCrossed size={20} />
          </div>
          <div>
            <h1 className="h5 fw-semibold mb-0 text-dark">CodeSpark Hostel</h1>
            <div className="text-muted" style={{ fontSize: '0.78rem' }}>
              Food Management • Role-Based Sign In
            </div>
          </div>
        </div>

        {error && <div className="alert alert-danger py-2 small">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label small fw-medium text-secondary">Username</label>
            <input
              type="text"
              className="form-control"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin, manager, or student"
              required
            />
          </div>
          <div className="mb-4">
            <label className="form-label small fw-medium text-secondary">Password</label>
            <input
              type="password"
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              required
            />
          </div>
          <button type="submit" className="btn btn-ta-primary w-100 py-2">
            Sign In
          </button>
        </form>

        <div className="d-flex align-items-center gap-2 my-4">
          <hr className="flex-grow-1 m-0" />
          <span className="text-muted" style={{ fontSize: '0.75rem' }}>
            Quick Demo Login
          </span>
          <hr className="flex-grow-1 m-0" />
        </div>

        <div className="row g-2">
          <div className="col-4">
            <button
              type="button"
              onClick={() => onLogin(SAMPLE_USERS.find((u) => u.role === 'ADMIN'))}
              className="btn btn-ta-outline w-100 text-start p-2 d-flex flex-column gap-1"
            >
              <UserCog size={16} style={{ color: '#465fff' }} />
              <span className="fw-semibold" style={{ fontSize: '0.78rem' }}>Admin</span>
              <span className="text-muted" style={{ fontSize: '0.68rem' }}>All Modules</span>
            </button>
          </div>
          <div className="col-4">
            <button
              type="button"
              onClick={() => onLogin(SAMPLE_USERS.find((u) => u.role === 'MANAGER'))}
              className="btn btn-ta-outline w-100 text-start p-2 d-flex flex-column gap-1"
            >
              <ShieldCheck size={16} className="text-success" />
              <span className="fw-semibold" style={{ fontSize: '0.78rem' }}>Manager</span>
              <span className="text-muted" style={{ fontSize: '0.68rem' }}>Food Mgmt</span>
            </button>
          </div>
          <div className="col-4">
            <button
              type="button"
              onClick={() => onLogin(SAMPLE_USERS.find((u) => u.role === 'STUDENT'))}
              className="btn btn-ta-outline w-100 text-start p-2 d-flex flex-column gap-1"
            >
              <GraduationCap size={16} style={{ color: '#465fff' }} />
              <span className="fw-semibold" style={{ fontSize: '0.78rem' }}>Student</span>
              <span className="text-muted" style={{ fontSize: '0.68rem' }}>Read-Only</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
