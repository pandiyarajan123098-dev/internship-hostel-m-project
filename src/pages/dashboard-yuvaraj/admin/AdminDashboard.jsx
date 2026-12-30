import React, { useState } from 'react';
import { Users, BedDouble, Bed } from 'lucide-react';
import DashboardLayout from '../shared/DashboardLayout';
import StatCard from '../shared/StatCard';
import { ROLES } from '../shared/navigationConfig';
import FeeOverviewCard from './components/FeeOverviewCard';
import MonthlyExpensesCard from './components/MonthlyExpensesCard';
import PendingComplaintsCard from './components/PendingComplaintsCard';
import FoodOverviewCard from './components/FoodOverviewCard';
import './AdminDashboard.css';

const ADMIN_NOTIFICATIONS = [
  { id: 1, title: '3 pending hostel complaints need review', time: '15 mins ago' },
  { id: 2, title: 'December fee collection reached 72%', time: '2 hours ago' },
];

export default function AdminDashboard({ embedded = false, onNavigate }) {
  const [activeNav, setActiveNav] = useState('dashboard');

  const handleNavigate = (target, mappedTarget) => {
    if (onNavigate) {
      onNavigate(mappedTarget || target);
    } else {
      setActiveNav(target);
    }
  };

  const content = (
    <div className="d-flex flex-column gap-3 hms-page-enter" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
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
          label="Total Rooms"
          value="120"
          trend="+0%"
          trendDirection="up"
          icon={BedDouble}
          tone="purple"
        />
        <StatCard
          label="Occupied Beds"
          value="96"
          trend="+80%"
          trendDirection="up"
          icon={Bed}
          tone="green"
        />
        <StatCard
          label="Vacant Beds"
          value="24"
          trend="-20%"
          trendDirection="down"
          icon={Bed}
          tone="orange"
        />
      </div>

      {/* Row 2: Fee Overview & Monthly Expenses */}
      <div className="hms-row-2col">
        <FeeOverviewCard
          collected={144000}
          pending={56000}
          percentage={72}
          onViewDetails={() => handleNavigate('fees', 'fee-management')}
        />
        <MonthlyExpensesCard
          onViewDetails={() => handleNavigate('expenses', 'expense-management')}
        />
      </div>

      {/* Row 3: Pending Complaints & Food Management Overview */}
      <div className="hms-row-2col">
        <PendingComplaintsCard
          count={3}
          status="Needs Attention"
          onViewComplaints={() => handleNavigate('complaints', 'complaint-management')}
        />
        <FoodOverviewCard />
      </div>
    </div>
  );

  if (embedded) {
    return content;
  }

  return (
    <DashboardLayout
      role={ROLES.ADMIN}
      activeItem={activeNav}
      onSelectItem={setActiveNav}
      headerTitle="Dashboard"
      headerSubtitle="Hostel Management System"
      userName="Arjun Mehta"
      userRoleLabel="Administrator"
      avatarInitial="A"
      notificationCount={ADMIN_NOTIFICATIONS.length}
      notifications={ADMIN_NOTIFICATIONS}
    >
      {content}
    </DashboardLayout>
  );
}
