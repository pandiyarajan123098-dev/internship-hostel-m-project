import React, { useState, useEffect } from 'react';
import { Users, LogIn, Bed, AlertCircle, X } from 'lucide-react';
import DashboardLayout from '../shared/DashboardLayout';
import StatCard from '../shared/StatCard';
import { ROLES } from '../shared/navigationConfig';
import QuickActionsBar from './components/QuickActionsBar';
import OperationsOverview from './components/OperationsOverview';
import DailyTrackingCards from './components/DailyTrackingCards';
import './ManagerDashboard.css';

const MANAGER_NOTIFICATIONS = [
  { id: 1, title: 'New student check-in: Karan Verma (A-204)', time: '10 mins ago' },
  { id: 2, title: '3 complaints awaiting manager review', time: '1 hour ago' },
  { id: 3, title: 'Visitor Suresh Verma checked in at Gate 1', time: '2 hours ago' },
];

const NAV_MAP = {
  students: 'student-management',
  rooms: 'room-bed-management',
  fees: 'fee-management',
  complaints: 'complaint-management',
  visitors: 'visitor-management',
  food: 'food-management',
};

export default function ManagerDashboard({ embedded = false, onNavigate }) {
  const [activeNav, setActiveNav] = useState('dashboard');
  const [actionNotice, setActionNotice] = useState(null);
  const [activeModal, setActiveModal] = useState(null);
  const [modalInput, setModalInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && activeModal) {
        setActiveModal(null);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [activeModal]);

  const handleQuickAction = (label) => {
    if (label === 'Review Complaints') {
      handleNavigate('complaints');
      return;
    }
    setModalInput('');
    setActiveModal(label);
  };

  const handleModalSubmit = (e) => {
    e.preventDefault();
    if (isSubmitting || !modalInput.trim()) return;
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setActionNotice({
        type: 'success',
        text: `${activeModal} completed for "${modalInput.trim()}" (preview mode).`,
      });
      setActiveModal(null);
    }, 350);
  };

  const handleNavigate = (target) => {
    if (onNavigate) {
      onNavigate(NAV_MAP[target] || target);
    } else {
      setActiveNav(target);
    }
  };

  const content = (
    <div className="hms-page-enter" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Row 1: 4 Statistics Cards */}
      <div className="hms-stats-grid">
        <StatCard
          label="Total Students"
          value="248"
          trend="+5%"
          trendDirection="up"
          icon={Users}
          tone="blue"
        />
        <StatCard
          label="Today's Check-ins"
          value="14"
          trend="+3 today"
          trendDirection="up"
          icon={LogIn}
          tone="green"
        />
        <StatCard
          label="Available Beds"
          value="24"
          trend="Across 3 blocks"
          trendDirection="neutral"
          icon={Bed}
          tone="purple"
        />
        <StatCard
          label="Pending Complaints"
          value="3"
          trend="Needs Attention"
          trendDirection="down"
          icon={AlertCircle}
          tone="orange"
        />
      </div>

      {/* Quick Actions */}
      <QuickActionsBar onAction={handleQuickAction} />

      {actionNotice && (
        <div className={`hms-toast-banner ${actionNotice.type || 'info'}`} role="status">
          <span>{actionNotice.text}</span>
          <button
            type="button"
            onClick={() => setActionNotice(null)}
            style={{
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              color: 'inherit',
              display: 'flex',
            }}
            aria-label="Dismiss notice"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Daily Operations & Management Overview */}
      <OperationsOverview onNavigate={handleNavigate} />
      <DailyTrackingCards onNavigate={handleNavigate} />

      {activeModal && (
        <div
          className="hms-modal-overlay"
          onClick={() => !isSubmitting && setActiveModal(null)}
          role="dialog"
          aria-modal="true"
          aria-label={activeModal}
        >
          <div className="hms-modal-dialog" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: '#172554' }}>
                {activeModal}
              </h3>
              <button
                type="button"
                onClick={() => !isSubmitting && setActiveModal(null)}
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748B' }}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleModalSubmit}>
              <label style={{ display: 'block', fontSize: '0.82rem', color: '#64748B', marginBottom: 6 }}>
                Student Name / Room Reference
              </label>
              <input
                type="text"
                className="stu-input"
                style={{ width: '100%', marginBottom: 16 }}
                placeholder="e.g. Karthik Reddy • Room A-204"
                value={modalInput}
                onChange={(e) => setModalInput(e.target.value)}
                autoFocus
                required
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  disabled={isSubmitting}
                  style={{
                    padding: '8px 14px',
                    borderRadius: 9,
                    border: '1px solid #E2E8F0',
                    background: '#FFFFFF',
                    color: '#475569',
                    fontSize: '0.83rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="stu-btn-primary"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                >
                  {isSubmitting && <span className="hms-spinner" />}
                  <span>{isSubmitting ? 'Saving...' : 'Confirm'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );

  if (embedded) {
    return content;
  }

  return (
    <DashboardLayout
      role={ROLES.MANAGER}
      activeItem={activeNav}
      onSelectItem={setActiveNav}
      headerTitle="Manager Dashboard"
      headerSubtitle="Hostel Management System"
      userName="Rohan Sharma"
      userRoleLabel="Hostel Manager"
      avatarInitial="R"
      notificationCount={MANAGER_NOTIFICATIONS.length}
      notifications={MANAGER_NOTIFICATIONS}
    >
      {content}
    </DashboardLayout>
  );
}
