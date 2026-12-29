import React from 'react';
import { Plus, CalendarDays } from 'lucide-react';

export default function QuickActions({ onAddNewMenu, onOpenWeeklyPlanner }) {
  return (
    <section className="row g-3 h-100" aria-label="Quick Actions">
      <div className="col-6">
        <button type="button" onClick={onAddNewMenu} className="ta-blue-action-card w-100 h-100">
          <span className="ta-blue-action-icon">
            <Plus size={16} strokeWidth={2.4} />
          </span>
          <span className="fw-semibold" style={{ fontSize: '0.86rem' }}>
            Add new menu
          </span>
        </button>
      </div>

      <div className="col-6">
        <button type="button" onClick={onOpenWeeklyPlanner} className="ta-blue-action-card w-100 h-100">
          <span className="ta-blue-action-icon">
            <CalendarDays size={16} strokeWidth={2.2} />
          </span>
          <span className="fw-semibold" style={{ fontSize: '0.86rem' }}>
            Weekly planner
          </span>
        </button>
      </div>
    </section>
  );
}
