import React, { useEffect, useState } from "react";
import ModuleShell from "./components/layout/ModuleShell.jsx";
import NotificationDrawer from "./components/layout/NotificationDrawer.jsx";
import FeeManagementPage from "./pages/FeeManagementPage.jsx";
import FinancialReportsPage from "./pages/FinancialReportsPage.jsx";
import { fetchNotificationsForRole } from "./services/feeService.js";

/**
 * Standalone Preview Host for ONLY the two owned modules:
 *   1. Fee Management
 *   2. Financial Reports
 *
 * When integrating into the team's main React app, import FeeManagementPage
 * and FinancialReportsPage directly into your existing router & AuthContext.
 */
export default function App() {
  const [activeModule, setActiveModule] = useState("fees");
  const [role, setRole] = useState("ADMIN");
  const [searchValue, setSearchValue] = useState("");
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [toastMsg, setToastMsg] = useState("");

  const notify = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 3500);
  };

  useEffect(() => {
    fetchNotificationsForRole(role).then(setNotifications);
    if (role !== "ADMIN" && activeModule === "reports") {
      setActiveModule("fees");
    }
  }, [role, activeModule]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleMarkRead = (id) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const title = activeModule === "reports" ? "Financial Reports" : "Fee Management";
  const subtitle =
    activeModule === "reports"
      ? "Overview and breakdown · December 2026"
      : role === "STUDENT"
      ? "Personal Hostel Fee Ledger & Receipts"
      : role === "WARDEN"
      ? "Kaveri Hall (Block A) · Operational Fee Status"
      : "December 2026 · Hostel Fee Ledger & Collections";

  return (
    <>
      <ModuleShell
        activeModule={activeModule}
        onSelectModule={setActiveModule}
        role={role}
        onChangeRole={(nextRole) => {
          setRole(nextRole);
          setSearchValue("");
        }}
        title={title}
        subtitle={subtitle}
        searchValue={searchValue}
        onSearchChange={role === "STUDENT" ? null : setSearchValue}
        searchPlaceholder={
          activeModule === "reports"
            ? "Search transactions, student IDs..."
            : "Search student, room, or ID..."
        }
        unreadCount={unreadCount}
        onOpenNotifications={() => setNotifOpen(true)}
      >
        {activeModule === "fees" ? (
          <FeeManagementPage
            role={role}
            assignedHostelId="BLK-A"
            studentCode="STU-1001"
            globalSearch={searchValue}
            onNotify={notify}
          />
        ) : (
          <FinancialReportsPage role={role} globalSearch={searchValue} onNotify={notify} />
        )}
      </ModuleShell>

      <NotificationDrawer
        open={notifOpen}
        onClose={() => setNotifOpen(false)}
        notifications={notifications}
        onMarkRead={handleMarkRead}
      />

      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-50 bg-hf-text text-white px-4 py-2.5 rounded-ctrl shadow-lg text-[13px] font-medium">
          {toastMsg}
        </div>
      )}
    </>
  );
}
