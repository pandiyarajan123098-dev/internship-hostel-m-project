import React from 'react';
import AdminDashboard from './admin/AdminDashboard';
import ManagerDashboard from './manager/ManagerDashboard';
import StudentDashboard from './student/StudentDashboard';

/**
 * Role-based dashboard router for embedding inside the main application.
 * Enforces strict role isolation: students cannot access Admin or Manager views.
 */
export default function RoleDashboardRouter({ userRole, userName, onNavigate }) {
  if (userRole === 'ADMIN') {
    return <AdminDashboard embedded onNavigate={onNavigate} />;
  }

  if (userRole === 'MANAGER') {
    return <ManagerDashboard embedded onNavigate={onNavigate} />;
  }

  return (
    <StudentDashboard
      embedded
      onNavigate={onNavigate}
      studentName={userName || 'Student'}
    />
  );
}
