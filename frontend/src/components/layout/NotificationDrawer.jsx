import React from "react";
import { Bell, X } from "lucide-react";
import { formatDate, formatINR } from "../../utils/format.js";

export default function NotificationDrawer({ open, onClose, notifications = [], onMarkRead }) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/25"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-[390px] max-w-[95vw] h-full bg-white shadow-2xl border-l border-hf-border flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 border-b border-hf-border">
          <div className="flex items-center gap-2">
            <Bell size={18} className="text-hf-primary" />
            <h3 className="text-[16px] font-semibold text-hf-text">Fee Notifications</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-ctrl flex items-center justify-center text-hf-secondary hover:bg-hf-bg"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
          {notifications.length === 0 ? (
            <div className="p-8 text-center text-[13.5px] text-hf-secondary">
              You are all caught up. No notifications.
            </div>
          ) : (
            notifications.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => onMarkRead?.(n.id)}
                className={`w-full text-left px-5 py-4 transition-colors hover:bg-hf-bg ${
                  n.read ? "bg-white" : "bg-[#EFF6FF]"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="text-[13.5px] font-semibold text-hf-text">{n.title}</div>
                  {!n.read && <span className="w-2 h-2 rounded-full bg-hf-primary mt-1.5 shrink-0" />}
                </div>
                <p className="text-[12.5px] text-hf-secondary mt-1 leading-relaxed">{n.message}</p>
                <div className="flex items-center justify-between text-[11px] text-hf-muted mt-2">
                  <span>{n.amountDue != null ? `Due: ${formatINR(n.amountDue)}` : n.role}</span>
                  <span>{formatDate(n.createdAt)}</span>
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
