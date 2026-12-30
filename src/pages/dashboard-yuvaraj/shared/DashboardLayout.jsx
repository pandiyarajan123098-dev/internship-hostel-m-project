import React, { useState } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import './Dashboard.css';

export default function DashboardLayout({
  role,
  activeItem = 'dashboard',
  onSelectItem,
  headerTitle,
  headerSubtitle = 'Hostel Management System',
  userName,
  userRoleLabel,
  avatarInitial,
  notificationCount = 0,
  notifications = [],
  children,
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="hms-shell">
      <div
        className={`hms-mobile-backdrop ${mobileOpen ? 'open' : ''}`}
        onClick={() => setMobileOpen(false)}
        aria-hidden="true"
      />

      <Sidebar
        role={role}
        activeItem={activeItem}
        onSelectItem={onSelectItem}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((prev) => !prev)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className={`hms-main ${collapsed ? 'sidebar-collapsed' : ''}`}>
        <Header
          title={headerTitle}
          subtitle={headerSubtitle}
          userName={userName}
          userRoleLabel={userRoleLabel}
          avatarInitial={avatarInitial}
          notificationCount={notificationCount}
          notifications={notifications}
          onOpenMobileMenu={() => setMobileOpen(true)}
          onNavigate={onSelectItem}
        />

        <main className="hms-content hms-page-enter">{children}</main>
      </div>
    </div>
  );
}
