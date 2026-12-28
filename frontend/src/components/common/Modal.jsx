import React from "react";
import { X } from "lucide-react";

export default function Modal({ open, onClose, title, subtitle, size = "md", footer, children }) {
  if (!open) return null;
  const maxW = size === "lg" ? "max-w-[820px]" : "max-w-[560px]";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        className={`w-full ${maxW} max-h-[90vh] bg-white border border-hf-border rounded-[14px] shadow-xl flex flex-col overflow-hidden`}
      >
        <div className="flex items-start justify-between px-5 py-4 border-b border-hf-border">
          <div>
            <h3 className="text-[17px] font-bold text-hf-text">{title}</h3>
            {subtitle && <p className="text-[12.5px] text-hf-secondary mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-ctrl flex items-center justify-center text-hf-secondary hover:bg-hf-bg hover:text-hf-text"
          >
            <X size={18} />
          </button>
        </div>
        <div className="p-5 overflow-y-auto flex-1 space-y-4">{children}</div>
        {footer && (
          <div className="px-5 py-3.5 border-t border-hf-border bg-[#F8FAFC] flex items-center justify-end gap-2.5">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
