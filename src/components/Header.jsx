import React, { useState, useRef, useEffect } from 'react';
import {
  Menu,
  Bell,
  ChevronDown,
  RotateCcw,
  LogOut,
  ArrowLeftRight,
} from 'lucide-react';

export default function Header({
  user,
  title,
  subtitle,
  currentDateDisplay,
  notifications,
  unreadCount,
  onMarkAllRead,
  onOpenMobileSidebar,
  onResetDemoData,
  onSelectRole,
  onLogout,
}) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <header className="ta-header">
      <div className="d-flex align-items-center gap-2 gap-sm-3 min-w-0 flex-grow-1">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          className="ta-icon-square-btn d-lg-none flex-shrink-0"
          aria-label="Open navigation"
        >
          <Menu size={18} />
        </button>

        <div className="min-w-0 flex-grow-1">
          <h1 className="h5 fw-semibold mb-0 text-truncate text-dark">{title}</h1>
          <div className="d-flex flex-wrap align-items-center gap-2 text-muted small ta-header-subwrap">
            <span className="text-truncate d-block">{subtitle}</span>
            <span className="d-none d-sm-inline text-secondary">•</span>
            <span className="d-none d-sm-inline">{currentDateDisplay}</span>
          </div>
        </div>
      </div>

      <div className="d-flex align-items-center gap-2 gap-sm-3 flex-shrink-0">
        {/* Notifications */}
        <div className="position-relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setProfileOpen(false);
            }}
            className="ta-icon-circle-btn"
            aria-label="Notifications"
            aria-expanded={notifOpen}
          >
            <Bell size={18} strokeWidth={1.9} />
            {unreadCount > 0 && (
              <span className="ta-notif-count">{unreadCount > 9 ? '9+' : unreadCount}</span>
            )}
          </button>

          {notifOpen && (
            <div className="ta-dropdown-panel p-3" style={{ width: '300px' }}>
              <div className="d-flex align-items-center justify-content-between border-bottom pb-2 mb-2">
                <span className="fw-semibold small text-dark">Notifications</span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={onMarkAllRead}
                    className="btn btn-link btn-sm p-0 text-decoration-none"
                    style={{ color: '#465fff', fontSize: '0.75rem' }}
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <div className="ta-scrollbar" style={{ maxHeight: '230px', overflowY: 'auto' }}>
                {notifications.length === 0 ? (
                  <p className="text-center text-muted small py-4 mb-0">No recent notifications.</p>
                ) : (
                  notifications.slice(0, 5).map((item) => (
                    <div key={item.id} className="border-bottom py-2">
                      <div className="small text-dark">{item.title}</div>
                      <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                        {item.time}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Profile */}
        <div className="position-relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotifOpen(false);
            }}
            className="btn btn-link text-decoration-none d-flex align-items-center gap-2 p-0 p-sm-1 rounded-pill"
            aria-expanded={profileOpen}
          >
            <span className="ta-avatar">{user.firstName.slice(0, 1).toUpperCase()}</span>
            <span className="d-none d-md-inline small fw-medium text-dark">{user.name}</span>
            <ChevronDown size={15} className="d-none d-sm-inline text-muted" />
          </button>

          {profileOpen && (
            <div className="ta-dropdown-panel p-2" style={{ width: '220px' }}>
              <div className="border-bottom px-2 py-2 mb-1">
                <div className="small fw-semibold text-dark">{user.name}</div>
                <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                  {user.roleLabel}
                </div>
              </div>
              <div className="d-flex flex-column gap-1">
                {(user.role === 'MANAGER' || user.role === 'ADMIN') && (
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      onResetDemoData();
                    }}
                    className="btn btn-sm btn-light bg-transparent border-0 text-start d-flex align-items-center gap-2 px-2 py-2"
                  >
                    <RotateCcw size={14} className="text-muted" />
                    <span>Reset Sample Data</span>
                  </button>
                )}
                {['ADMIN', 'MANAGER', 'STUDENT']
                  .filter((r) => r !== user.role)
                  .map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        onSelectRole(r);
                      }}
                      className="btn btn-sm btn-light bg-transparent border-0 text-start d-flex align-items-center gap-2 px-2 py-2"
                    >
                      <ArrowLeftRight size={14} className="text-muted" />
                      <span>Switch to {r.charAt(0) + r.slice(1).toLowerCase()}</span>
                    </button>
                  ))}
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    onLogout();
                  }}
                  className="btn btn-sm btn-light bg-transparent border-0 border-top rounded-0 text-start text-danger d-flex align-items-center gap-2 px-2 py-2 mt-1"
                >
                  <LogOut size={14} />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
