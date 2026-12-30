import React from 'react';
import { UserPlus, BedDouble, CreditCard, ClipboardCheck } from 'lucide-react';

const ACTIONS = [
  {
    id: 'add-student',
    label: 'Add Student',
    icon: UserPlus,
    bg: '#EFF6FF',
    color: '#2563EB',
  },
  {
    id: 'allocate-room',
    label: 'Allocate Room',
    icon: BedDouble,
    bg: '#F3E8FF',
    color: '#8B5CF6',
  },
  {
    id: 'record-payment',
    label: 'Record Payment',
    icon: CreditCard,
    bg: '#ECFDF5',
    color: '#10B981',
  },
  {
    id: 'review-complaints',
    label: 'Review Complaints',
    icon: ClipboardCheck,
    bg: '#FFF7ED',
    color: '#F97316',
  },
];

export default function QuickActionsBar({ onAction }) {
  return (
    <div className="mgr-quick-actions" role="region" aria-label="Quick Actions">
      {ACTIONS.map((action) => {
        const Icon = action.icon;
        return (
          <button
            key={action.id}
            type="button"
            className="mgr-action-btn"
            onClick={() => onAction && onAction(action.label)}
          >
            <span
              className="mgr-action-icon"
              style={{ backgroundColor: action.bg, color: action.color }}
            >
              <Icon size={18} />
            </span>
            <span>{action.label}</span>
          </button>
        );
      })}
    </div>
  );
}
