import React, { useState } from 'react';
import { DoorOpen, Bed, IndianRupee, CalendarCheck } from 'lucide-react';
import DashboardLayout from '../shared/DashboardLayout';
import StatCard from '../shared/StatCard';
import { ROLES } from '../shared/navigationConfig';
import RoomDetailsCard from './components/RoomDetailsCard';
import StudentFeeCard from './components/StudentFeeCard';
import StudentFoodCard from './components/StudentFoodCard';
import StudentComplaintsCard from './components/StudentComplaintsCard';
import StudentNotificationsCard from './components/StudentNotificationsCard';
import './StudentDashboard.css';

const STUDENT_NOTIFICATIONS = [
  { id: 1, title: 'Fee reminder: ₹12,000 due by 15 Jan', time: '1 hour ago' },
  { id: 2, title: 'Sunday special lunch menu published', time: 'Yesterday' },
];

export default function StudentDashboard({
  embedded = false,
  onNavigate,
  studentName = 'Karthik Reddy',
}) {
  const [activeNav, setActiveNav] = useState('dashboard');

  const handleNavigate = (target, mappedTarget) => {
    if (onNavigate) {
      onNavigate(mappedTarget || target);
    } else {
      setActiveNav(target);
    }
  };

  const content = (
    <div className="hms-page-enter" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Row 1: 4 Personal Statistics Cards */}
      <div className="hms-stats-grid">
        <StatCard
          label="My Room Number"
          value="A-204"
          trend="Block A"
          trendDirection="neutral"
          icon={DoorOpen}
          tone="blue"
        />
        <StatCard
          label="My Bed Number"
          value="Bed B2"
          trend="Occupied"
          trendDirection="up"
          icon={Bed}
          tone="purple"
        />
        <StatCard
          label="My Fee Balance"
          value="₹12,000"
          trend="Due 15 Jan"
          trendDirection="down"
          icon={IndianRupee}
          tone="orange"
        />
        <StatCard
          label="My Attendance"
          value="94%"
          trend="+2% this month"
          trendDirection="up"
          icon={CalendarCheck}
          tone="green"
        />
      </div>

      {/* Row 2: My Room Details & My Fee Overview */}
      <div className="hms-row-equal">
        <RoomDetailsCard />
        <StudentFeeCard onViewFees={() => handleNavigate('fees', 'fee-management')} />
      </div>

      {/* Row 3: Today's Food Overview */}
      <StudentFoodCard />

      {/* Row 4: My Complaints & Notifications */}
      <div className="hms-row-equal">
        <StudentComplaintsCard />
        <StudentNotificationsCard />
      </div>
    </div>
  );

  if (embedded) {
    return content;
  }

  return (
    <DashboardLayout
      role={ROLES.STUDENT}
      activeItem={activeNav}
      onSelectItem={setActiveNav}
      headerTitle={`Welcome, ${studentName}`}
      headerSubtitle="Hostel Management System"
      userName={studentName}
      userRoleLabel="Student • B.Tech CSE"
      avatarInitial={studentName.charAt(0).toUpperCase()}
      notificationCount={STUDENT_NOTIFICATIONS.length}
      notifications={STUDENT_NOTIFICATIONS}
    >
      {content}
    </DashboardLayout>
  );
}
