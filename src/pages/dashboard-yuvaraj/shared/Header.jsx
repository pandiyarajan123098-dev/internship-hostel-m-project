import React, { useState, useRef, useEffect } from 'react';
import { Bell, Calendar, ChevronDown, Menu, User, LogOut, ShieldCheck } from 'lucide-react';

export default function Header({
  title,
  subtitle = 'Hostel Management System',
  userName,
  userRoleLabel,
  avatarInitial,
  notificationCount = 0,
  notifications = [],
  onOpenMobileMenu,
  onNavigate,
}) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const formattedDate = new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date());

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    };
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const initial = avatarInitial || (userName ? userName.charAt(0).toUpperCase() : 'U');

  return (
    <header className="hms-header">
      <div className="hms-header-left">
        <button
          type="button"
          className="hms-mobile-menu-btn"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>

        <div>
          <h1 className="hms-header-title">{title}</h1>
          <p className="hms-header-subtitle">{subtitle}</p>
        </div>
      </div>

      <div className="hms-header-right">
        <div className="hms-date-pill" title="Current Date">
          <Calendar size={14} color="#2563EB" />
          <span>{formattedDate}</span>
        </div>

        <div className="hms-notif-wrapper" ref={notifRef}>
          <button
            type="button"
            className="hms-icon-circle-btn"
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setProfileOpen(false);
            }}
            title="View Notifications"
            aria-label="Notifications"
          >
            <Bell size={18} className={notificationCount > 0 ? 'hms-bell-ring' : ''} />
            {notificationCount > 0 && (
              <span className="hms-notif-badge">{notificationCount}</span>
            )}
          </button>

          {notifOpen && (
            <div className="hms-dropdown-menu" style={{ minWidth: 280 }}>
              <div className="hms-dropdown-header">
                <div style={{ fontWeight: 700, fontSize: '0.86rem', color: '#172554' }}>
                  Notifications ({notificationCount})
                </div>
              </div>
              {notifications.length === 0 ? (
                <div style={{ padding: '12px 10px', fontSize: '0.82rem', color: '#64748B' }}>
                  No new notifications.
                </div>
              ) : (
                notifications.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="hms-dropdown-item"
                    onClick={() => {
                      setNotifOpen(false);
                      if (onNavigate) onNavigate('notifications');
                    }}
                  >
                    <div style={{ textAlign: 'left' }}>
                      <div style={{ fontWeight: 600, fontSize: '0.82rem', color: '#172554' }}>
                        {item.title}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#64748B' }}>
                        {item.time}
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        <div className="hms-profile-wrapper" ref={profileRef}>
          <button
            type="button"
            className="hms-profile-btn"
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotifOpen(false);
            }}
            aria-expanded={profileOpen}
          >
            <span className="hms-avatar">{initial}</span>
            <span className="hms-profile-name">{userName}</span>
            <ChevronDown size={15} color="#64748B" />
          </button>

          {profileOpen && (
            <div className="hms-dropdown-menu">
              <div className="hms-dropdown-header">
                <div style={{ fontWeight: 700, fontSize: '0.86rem', color: '#172554' }}>
                  {userName}
                </div>
                <div
                  style={{
                    fontSize: '0.75rem',
                    color: '#64748B',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                    marginTop: 2,
                  }}
                >
                  <ShieldCheck size={13} color="#2563EB" />
                  <span>{userRoleLabel}</span>
                </div>
              </div>
              <button
                type="button"
                className="hms-dropdown-item"
                onClick={() => {
                  setProfileOpen(false);
                  if (onNavigate) onNavigate('settings');
                }}
              >
                <User size={15} color="#64748B" />
                <span>Profile &amp; Settings</span>
              </button>
              <button
                type="button"
                className="hms-dropdown-item"
                onClick={() => setProfileOpen(false)}
                style={{ color: '#EF4444' }}
              >
                <LogOut size={15} color="#EF4444" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
