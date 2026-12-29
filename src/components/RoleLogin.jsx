import React, { useState } from 'react';
import { ShieldCheck, GraduationCap, UserCog, UtensilsCrossed } from 'lucide-react';
import { SAMPLE_USERS } from '../data/foodData';
import { ROOM_BED_STORAGE_KEY, INITIAL_STUDENTS } from '../data/roomBedData';

function loadHostelStudents() {
  try {
    const raw = localStorage.getItem(ROOM_BED_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed?.students) && parsed.students.length > 0) {
        return parsed.students;
      }
    }
  } catch {
    // Fallback to initial students
  }
  return INITIAL_STUDENTS;
}

export default function RoleLogin({ onLogin }) {
  const [username, setUsername] = useState('manager');
  const [password, setPassword] = useState('manager123');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const userInput = username.trim().toLowerCase();
    const passInput = password.trim();

    // 1. Check Admin / Warden (Manager) / demo Student credentials
    const matchedStaff = SAMPLE_USERS.find(
      (u) =>
        (u.username.toLowerCase() === userInput || u.name.toLowerCase() === userInput) &&
        u.password === passInput
    );
    if (matchedStaff) {
      setError('');
      onLogin(matchedStaff);
      return;
    }

    // 2. Support Warden login using Name + Warden ID (WRD-001)
    if ((userInput === 'warden' || userInput === 'arjun mehta') && passInput.toUpperCase() === 'WRD-001') {
      const wardenUser = SAMPLE_USERS.find((u) => u.role === 'MANAGER');
      if (wardenUser) {
        setError('');
        onLogin(wardenUser);
        return;
      }
    }

    // 3. Check Student login using Student Name + Student ID (e.g., Veera + STU-2026-013)
    const students = loadHostelStudents();
    const matchedStudent = students.find(
      (s) =>
        s.name.toLowerCase() === userInput &&
        s.studentCode.toLowerCase() === passInput.toLowerCase()
    );
    if (matchedStudent) {
      setError('');
      onLogin({
        id: matchedStudent.id,
        username: matchedStudent.name,
        studentCode: matchedStudent.studentCode,
        name: matchedStudent.name,
        firstName: matchedStudent.name.split(' ')[0],
        role: 'STUDENT',
        roleLabel: 'Student',
        subtitle: `${matchedStudent.studentCode} • ${matchedStudent.course}`,
      });
      return;
    }

    setError(
      'Invalid credentials. For Student login enter Name & Student ID (e.g. Veera / STU-2026-013), or use Quick Demo Login below.'
    );
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center p-3" style={{ backgroundColor: '#f9fafb' }}>
      <div className="ta-card shadow-sm p-4 p-sm-5" style={{ maxWidth: '450px', width: '100%' }}>
        <div className="d-flex align-items-center gap-3 mb-4">
          <div className="ta-brand-badge" style={{ width: '40px', height: '40px' }}>
            <UtensilsCrossed size={20} />
          </div>
          <div>
            <h1 className="h5 fw-semibold mb-0 text-dark">CodeSpark Hostel</h1>
            <div className="text-muted" style={{ fontSize: '0.78rem' }}>
              Smart Hostel Management • Role-Based Sign In
            </div>
          </div>
        </div>

        {error && <div className="alert alert-danger py-2 small">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label small fw-medium text-secondary">
              Name / Username
            </label>
            <input
              type="text"
              className="form-control"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. Veera, manager, or admin"
              required
            />
          </div>
          <div className="mb-3">
            <label className="form-label small fw-medium text-secondary">
              Student ID / Password
            </label>
            <input
              type="password"
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="e.g. STU-2026-013 or password"
              required
            />
            <div className="form-text" style={{ fontSize: '0.72rem' }}>
              Student: Name + Student ID (e.g. <strong>Veera</strong> / <strong>STU-2026-013</strong>) &bull; Warden: <strong>manager</strong> / <strong>manager123</strong>
            </div>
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
              <span className="text-muted" style={{ fontSize: '0.68rem' }}>Monitor</span>
            </button>
          </div>
          <div className="col-4">
            <button
              type="button"
              onClick={() => onLogin(SAMPLE_USERS.find((u) => u.role === 'MANAGER'))}
              className="btn btn-ta-outline w-100 text-start p-2 d-flex flex-column gap-1"
            >
              <ShieldCheck size={16} className="text-success" />
              <span className="fw-semibold" style={{ fontSize: '0.78rem' }}>Warden</span>
              <span className="text-muted" style={{ fontSize: '0.68rem' }}>Room Allocator</span>
            </button>
          </div>
          <div className="col-4">
            <button
              type="button"
              onClick={() => {
                const students = loadHostelStudents();
                const veera = students.find((s) => s.name.toLowerCase() === 'veera');
                if (veera) {
                  onLogin({
                    id: veera.id,
                    username: veera.name,
                    studentCode: veera.studentCode,
                    name: veera.name,
                    firstName: veera.name,
                    role: 'STUDENT',
                    roleLabel: 'Student',
                    subtitle: `${veera.studentCode} • ${veera.course}`,
                  });
                } else {
                  onLogin(SAMPLE_USERS.find((u) => u.role === 'STUDENT'));
                }
              }}
              className="btn btn-ta-outline w-100 text-start p-2 d-flex flex-column gap-1"
            >
              <GraduationCap size={16} style={{ color: '#465fff' }} />
              <span className="fw-semibold" style={{ fontSize: '0.78rem' }}>Veera</span>
              <span className="text-muted" style={{ fontSize: '0.68rem' }}>Student View</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
