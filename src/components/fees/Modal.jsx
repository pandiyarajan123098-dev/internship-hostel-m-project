import React from 'react';
import { X } from 'lucide-react';

export default function Modal({ open, onClose, title, subtitle, size = 'md', footer, children }) {
  if (!open) return null;
  const maxWidth = size === 'lg' ? '820px' : '560px';

  return (
    <div
      className="ta-modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="ta-modal-dialog w-100 d-flex flex-column"
        style={{ maxWidth, maxHeight: '90vh', borderRadius: '14px', overflow: 'hidden' }}
      >
        <div className="d-flex align-items-start justify-content-between px-4 py-3 border-bottom">
          <div>
            <h3 className="h6 fw-bold text-dark mb-0">{title}</h3>
            {subtitle && (
              <p className="text-muted mb-0 mt-1" style={{ fontSize: '0.78rem' }}>
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="btn btn-sm btn-light p-1"
          >
            <X size={18} />
          </button>
        </div>
        <div className="p-4 overflow-auto flex-grow-1 d-flex flex-column gap-3">{children}</div>
        {footer && (
          <div className="px-4 py-3 border-top bg-light d-flex justify-content-end gap-2">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
