import React from 'react';
import { ChevronRight, SlidersHorizontal } from 'lucide-react';
import { getTodayIso } from '../data/foodData';

export default function MealSchedule({
  selectedDate,
  mealTypes,
  dailyMenuForDate,
  foodItemsMap,
  onResetToday,
  onOpenCatalog,
  onSelectMealSlot,
}) {
  const isToday = selectedDate === getTodayIso();
  const formattedDate = new Date(`${selectedDate}T00:00:00`).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <section className="ta-card" aria-label="Today's Meal Schedule">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-4">
        <div>
          <h2 className="h6 fw-semibold text-dark mb-0">
            {isToday ? "Today's Meal Schedule" : 'Selected Meal Schedule'}
          </h2>
          <div className="text-muted" style={{ fontSize: '0.75rem' }}>
            {formattedDate}
          </div>
        </div>
        <div className="d-flex align-items-center gap-2">
          {!isToday && (
            <button type="button" onClick={onResetToday} className="btn btn-sm btn-ta-outline">
              Today
            </button>
          )}
          <button
            type="button"
            onClick={onOpenCatalog}
            className="btn btn-sm btn-ta-outline d-inline-flex align-items-center gap-1"
          >
            <SlidersHorizontal size={13} className="text-muted" />
            <span>Manage Items</span>
          </button>
        </div>
      </div>

      <div className="d-flex flex-column gap-3">
        {mealTypes.map((mt) => {
          const slot = dailyMenuForDate[mt.id];
          const itemNames = (slot?.itemIds || [])
            .map((id) => foodItemsMap[id]?.name)
            .filter(Boolean);
          const status = slot ? slot.status : 'Not Planned';
          const badgeClass =
            status === 'Published'
              ? 'ta-pill-success'
              : status === 'Draft'
              ? 'ta-pill-warning'
              : 'ta-pill-neutral';

          return (
            <button
              key={mt.id}
              type="button"
              onClick={() => onSelectMealSlot(mt)}
              className="ta-schedule-item"
            >
              <div className="d-flex align-items-start justify-content-between gap-2">
                <div>
                  <div className="small fw-semibold text-dark">{mt.name}</div>
                  <div className="text-muted ta-tabular" style={{ fontSize: '0.75rem' }}>
                    {mt.timeRange}
                  </div>
                </div>
                <div className="d-flex align-items-center gap-1">
                  <span className={`ta-pill ${badgeClass}`}>{status}</span>
                  <ChevronRight size={15} className="text-muted" />
                </div>
              </div>
              <div className="text-secondary mt-2" style={{ fontSize: '0.8rem', lineHeight: 1.5 }}>
                {itemNames.length > 0 ? itemNames.join(' · ') : 'No food items assigned yet.'}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
