import React, { useState } from 'react';
import AdminDashboard from './admin/AdminDashboard';
import ManagerDashboard from './manager/ManagerDashboard';
import StudentDashboard from './student/StudentDashboard';

/**
 * Self-contained role switcher wrapper for previewing all three dashboards.
 * Can be mounted directly during integration/review without modifying individual dashboards.
 */
export default function RoleDashboardDemo({ initialRole = 'admin' }) {
  const [role, setRole] = useState(initialRole);

  return (
    <div>
      <div
        style={{
          position: 'fixed',
          bottom: 18,
          right: 18,
          zIndex: 100,
          display: 'flex',
          gap: 6,
          padding: 6,
          borderRadius: 12,
          backgroundColor: '#FFFFFF',
          border: '1px solid #E2E8F0',
          boxShadow: '0 8px 24px rgba(23, 37, 84, 0.14)',
        }}
        role="group"
        aria-label="Preview Dashboard Role"
      >
        {[
          { id: 'admin', label: 'Admin' },
          { id: 'manager', label: 'Manager' },
          { id: 'student', label: 'Student' },
        ].map((item) => {
          const active = role === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setRole(item.id)}
              style={{
                padding: '7px 13px',
                borderRadius: 8,
                border: 'none',
                fontSize: '0.8rem',
                fontWeight: 600,
                cursor: 'pointer',
                backgroundColor: active ? '#2563EB' : '#F4F6FC',
                color: active ? '#FFFFFF' : '#172554',
              }}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {role === 'admin' && <AdminDashboard />}
      {role === 'manager' && <ManagerDashboard />}
      {role === 'student' && <StudentDashboard />}
    </div>
  );
}
