import React from 'react';
import {
  LayoutGrid,
  Users,
  BedDouble,
  CreditCard,
  Receipt,
  AlertCircle,
  Utensils,
  UserCheck,
  Bell,
  Settings,
  Home,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { getNavItemsForRole } from './navigationConfig';

const ICON_MAP = {
  LayoutGrid,
  Users,
  BedDouble,
  CreditCard,
  Receipt,
  AlertCircle,
  Utensils,
  UserCheck,
  Bell,
  Settings,
};

export default function Sidebar({
  role,
  activeItem = 'dashboard',
  onSelectItem,
  collapsed = false,
  onToggleCollapse,
  mobileOpen = false,
  onCloseMobile,
}) {
  const navItems = getNavItemsForRole(role);

  const handleItemClick = (id) => {
    if (onSelectItem) {
      onSelectItem(id);
    }
    if (onCloseMobile) {
      onCloseMobile();
    }
  };

  return (
    <aside
      className={`hms-sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}
      aria-label="Primary Navigation"
    >
      <div className="hms-sidebar-brand">
        <div className="hms-brand-left">
          <div className="hms-brand-logo" aria-hidden="true">
            <Home size={19} strokeWidth={2.2} />
          </div>
          <span className="hms-brand-name">CodeSpark</span>
        </div>

        <button
          type="button"
          className="hms-collapse-btn"
          onClick={onToggleCollapse}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <PanelLeftOpen size={15} /> : <PanelLeftClose size={15} />}
        </button>
      </div>

      <div className="hms-sidebar-menu-label">MENU</div>

      <nav className="hms-sidebar-nav">
        {navItems.map((item) => {
          const IconComponent = ICON_MAP[item.icon] || LayoutGrid;
          const isActive = activeItem === item.id;

          return (
            <button
              key={item.id}
              type="button"
              className={`hms-nav-item ${isActive ? 'active' : ''}`}
              onClick={() => handleItemClick(item.id)}
              title={collapsed ? item.displayLabel : undefined}
              aria-current={isActive ? 'page' : undefined}
            >
              <span className="hms-nav-icon">
                <IconComponent size={18} strokeWidth={isActive ? 2.2 : 1.85} />
              </span>
              <span className="hms-nav-label">{item.displayLabel}</span>
            </button>
          );
        })}
      </nav>

      {/* Subtle bottom wave matching reference design */}
      <svg
        className="hms-sidebar-wave"
        viewBox="0 0 256 76"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M0,38 C68,68 158,8 256,42 L256,76 L0,76 Z"
          fill="#EFF6FF"
        />
      </svg>
    </aside>
  );
}
