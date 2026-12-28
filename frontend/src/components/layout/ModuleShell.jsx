import React, { useState } from "react";
import {
  Bell,
  CreditCard,
  FileBarChart2,
  Menu,
  Search,
  ShieldCheck,
  Waves,
  X,
} from "lucide-react";

/**
 * Lightweight preview shell reproducing the exact Flowboard / HostelFlow
 * 240px sidebar + 72px header layout from the attached reference screenshots.
 * Only renders the two modules owned by this developer:
 *   1. Fee Management
 *   2. Financial Reports
 * Teammate-owned modules (Login, Dashboard, Food, Rooms, Students) are NOT implemented here.
 */
export default function ModuleShell({
  activeModule,
  onSelectModule,
  role,
  onChangeRole,
  title,
  subtitle,
  searchValue,
  onSearchChange,
  searchPlaceholder = "Search student, room, or ID...",
  unreadCount = 0,
  onOpenNotifications,
  children,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = [
    { id: "fees", label: "Fee Management", icon: CreditCard },
    ...(role === "ADMIN" ? [{ id: "reports", label: "Financial Reports", icon: FileBarChart2 }] : []),
  ];

  const roleLabels = {
    ADMIN: { name: "Admin User", sub: "Full Financial Access" },
    WARDEN: { name: "Warden · Block A", sub: "Assigned Hostel Only" },
    STUDENT: { name: "Aarav Nair", sub: "STU-1001 · Personal" },
  };
  const currentProfile = roleLabels[role] || roleLabels.ADMIN;

  return (
    <div className="min-h-screen flex bg-hf-bg text-hf-text">
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* 240px Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-[240px] shrink-0 bg-white border-r border-hf-border flex flex-col px-3.5 py-5 transition-transform ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="flex items-center justify-between px-2.5 pb-6">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-[10px] bg-hf-primary flex items-center justify-center text-white shrink-0">
              <Waves size={20} />
            </div>
            <div>
              <div className="text-[17px] font-bold leading-tight text-hf-text tracking-tight">
                HostelFlow
              </div>
              <div className="text-[12px] text-hf-secondary font-medium">Flowboard Hostel</div>
            </div>
          </div>
          <button
            type="button"
            className="lg:hidden text-hf-secondary"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 space-y-1" aria-label="Module navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeModule === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectModule(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full h-[42px] px-3.5 rounded-full flex items-center gap-2.5 text-[14px] transition-colors ${
                  active
                    ? "bg-hf-primary text-white font-semibold shadow-sm"
                    : "text-hf-secondary font-medium hover:bg-hf-bg hover:text-hf-text"
                }`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Preview Role Switcher for Testing RBAC Views */}
        <div className="mt-4 bg-hf-bg border border-hf-border rounded-card p-3 space-y-2">
          <div className="flex items-center gap-1.5 text-[12px] font-semibold text-hf-text">
            <ShieldCheck size={15} className="text-hf-primary" />
            <span>Preview Role View</span>
          </div>
          <p className="text-[11px] text-hf-secondary leading-snug">
            Isolated frontend preview. Real RBAC is enforced by the Team Leader&apos;s FastAPI backend.
          </p>
          <select
            value={role}
            onChange={(e) => onChangeRole(e.target.value)}
            aria-label="Preview role"
            className="w-full h-9 rounded-ctrl border border-hf-border bg-white px-2.5 text-[12.5px] font-medium text-hf-text outline-none focus:border-hf-primary"
          >
            <option value="ADMIN">Admin (Full Access)</option>
            <option value="WARDEN">Warden (Block A Only)</option>
            <option value="STUDENT">Student (STU-1001)</option>
          </select>
        </div>

        <div className="mt-3 px-2.5 text-[11px] text-hf-muted">
          HostelFlow v2.5 · Mock Data Mode
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* 72px Top Header */}
        <header className="sticky top-0 z-20 h-[72px] bg-white border-b border-hf-border px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden w-9 h-9 rounded-ctrl border border-hf-border flex items-center justify-center text-hf-text"
              aria-label="Open menu"
            >
              <Menu size={18} />
            </button>
            <div className="min-w-0">
              <h1 className="text-[24px] font-bold text-hf-text leading-tight tracking-tight truncate">
                {title}
              </h1>
              {subtitle && (
                <p className="text-[12.5px] text-hf-secondary truncate">{subtitle}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {onSearchChange && (
              <div className="relative hidden md:flex items-center">
                <Search size={16} className="absolute left-3 text-hf-muted pointer-events-none" />
                <input
                  type="text"
                  value={searchValue}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder={searchPlaceholder}
                  className="h-[40px] w-[260px] rounded-ctrl border border-hf-border bg-hf-bg pl-9 pr-12 text-[13px] text-hf-text placeholder:text-hf-muted outline-none focus:bg-white focus:border-hf-primary"
                />
                <span className="absolute right-2.5 text-[10.5px] text-hf-muted border border-hf-border bg-white rounded px-1.5 py-0.5">
                  ⌘K
                </span>
              </div>
            )}

            <button
              type="button"
              onClick={onOpenNotifications}
              aria-label="Open notifications"
              className="relative w-10 h-10 rounded-full border border-hf-border bg-white hover:border-hf-primary flex items-center justify-center text-hf-secondary hover:text-hf-primary transition-colors"
            >
              <Bell size={18} />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-hf-danger text-white text-[10px] font-bold flex items-center justify-center border-2 border-white">
                  {unreadCount}
                </span>
              )}
            </button>

            <div className="flex items-center gap-2.5 pl-1 pr-3 py-1 rounded-full border border-hf-border bg-white">
              <div className="w-8 h-8 rounded-full bg-hf-navy text-white text-[12px] font-bold flex items-center justify-center">
                {role[0]}
              </div>
              <div className="hidden sm:block leading-tight">
                <div className="text-[12.5px] font-semibold text-hf-text">{currentProfile.name}</div>
                <div className="text-[11px] text-hf-muted">{currentProfile.sub}</div>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content (24px padding) */}
        <main className="p-6 max-w-[1560px] w-full mx-auto space-y-5">{children}</main>
      </div>
    </div>
  );
}
