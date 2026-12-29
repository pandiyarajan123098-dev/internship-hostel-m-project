import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { formatDateIso, getTodayIso } from '../data/foodData';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export default function Calendar({ selectedDate, onSelectDate, scheduledDatesSet }) {
  const todayIso = getTodayIso();
  const [viewDate, setViewDate] = useState(() => new Date(`${selectedDate}T00:00:00`));

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const firstDay = new Date(year, month, 1);
  const startOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const prevMonthDays = new Date(year, month, 0).getDate();

  const cells = [];
  for (let i = startOffset - 1; i >= 0; i -= 1) {
    cells.push({ label: prevMonthDays - i, otherMonth: true, iso: null });
  }
  for (let d = 1; d <= daysInMonth; d += 1) {
    const iso = formatDateIso(new Date(year, month, d));
    cells.push({ label: d, otherMonth: false, iso });
  }
  const rem = cells.length % 7 === 0 ? 0 : 7 - (cells.length % 7);
  for (let d = 1; d <= rem; d += 1) {
    cells.push({ label: d, otherMonth: true, iso: null });
  }

  return (
    <section className="ta-card" aria-label="Food Menu Calendar">
      <div className="d-flex align-items-center justify-content-between mb-3 px-1">
        <button
          type="button"
          onClick={() => setViewDate(new Date(year, month - 1, 1))}
          className="btn btn-sm border-0 bg-transparent text-muted p-1"
          aria-label="Previous month"
        >
          <ChevronLeft size={16} />
        </button>
        <span className="fw-semibold text-dark" style={{ fontSize: '0.92rem' }}>
          {MONTH_NAMES[month]} {year}
        </span>
        <button
          type="button"
          onClick={() => setViewDate(new Date(year, month + 1, 1))}
          className="btn btn-sm border-0 bg-transparent text-muted p-1"
          aria-label="Next month"
        >
          <ChevronRight size={16} />
        </button>
      </div>

      <div
        className="ta-cal-grid text-muted mb-2"
        style={{ fontSize: '0.75rem', fontWeight: 500 }}
      >
        <span>Mo</span>
        <span>Tu</span>
        <span>We</span>
        <span>Th</span>
        <span>Fr</span>
        <span>Sa</span>
        <span>Su</span>
      </div>

      <div className="ta-cal-grid">
        {cells.map((cell, idx) => {
          if (cell.otherMonth) {
            return (
              <button key={`other-${idx}`} type="button" disabled className="ta-cal-day other-month">
                {cell.label}
              </button>
            );
          }
          const isToday = cell.iso === todayIso;
          const isSelected = cell.iso === selectedDate;
          const hasMenu = scheduledDatesSet.has(cell.iso);

          return (
            <button
              key={cell.iso}
              type="button"
              onClick={() => onSelectDate(cell.iso)}
              title={hasMenu ? 'Scheduled menu available' : 'Click to select date'}
              className={`ta-cal-day ${isToday ? 'is-today' : ''} ${isSelected ? 'is-selected' : ''}`}
            >
              <span>{cell.label}</span>
              {hasMenu && !isToday && (
                <span className="ta-cal-dots" aria-hidden="true">
                  <span style={{ backgroundColor: '#16a34a' }} />
                  <span style={{ backgroundColor: '#465fff' }} />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
