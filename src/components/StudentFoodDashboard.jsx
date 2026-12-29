import React, { useMemo, useRef, useState } from 'react';
import {
  Utensils,
  ClipboardList,
  CalendarCheck2,
  CalendarDays,
  Sunrise,
  Sun,
  Coffee,
  Moon,
  Clock,
} from 'lucide-react';
import Calendar from './Calendar';
import { getTodayIso, WEEKDAYS } from '../data/foodData';

const MEAL_ICON_MAP = {
  sunrise: Sunrise,
  sun: Sun,
  coffee: Coffee,
  moon: Moon,
  utensils: Utensils,
};

export default function StudentFoodDashboard({
  mealTypes,
  foodItemsMap,
  dailyMenus,
  weeklyMenus,
  selectedDate,
  onSelectDate,
}) {
  const [mobileWeekDay, setMobileWeekDay] = useState(WEEKDAYS[0]);
  const weeklySectionRef = useRef(null);

  const todayIso = getTodayIso();
  const isToday = selectedDate === todayIso;
  const todayWeekdayName = new Date(`${todayIso}T00:00:00`).toLocaleDateString('en-US', {
    weekday: 'long',
  });

  const publishedDatesSet = useMemo(() => {
    const set = new Set();
    Object.entries(dailyMenus).forEach(([dateKey, meals]) => {
      const hasPub = Object.values(meals).some(
        (m) => m?.status === 'Published' && (m.itemIds || []).length > 0
      );
      if (hasPub) set.add(dateKey);
    });
    return set;
  }, [dailyMenus]);

  const todayPublishedItemsCount = useMemo(() => {
    const todaySlots = dailyMenus[todayIso] || {};
    return mealTypes.reduce((sum, mt) => {
      const slot = todaySlots[mt.id];
      return slot?.status === 'Published' ? sum + (slot.itemIds?.length || 0) : sum;
    }, 0);
  }, [dailyMenus, todayIso, mealTypes]);

  const weeklyPublishedStats = useMemo(() => {
    const totalSlots = WEEKDAYS.length * mealTypes.length;
    let publishedSlots = 0;
    let publishedDays = 0;
    WEEKDAYS.forEach((day) => {
      const daySlots = weeklyMenus[day] || {};
      let dayHasPub = false;
      mealTypes.forEach((mt) => {
        if (daySlots[mt.id]?.status === 'Published') {
          publishedSlots += 1;
          dayHasPub = true;
        }
      });
      if (dayHasPub) publishedDays += 1;
    });
    const pct = totalSlots ? Math.round((publishedSlots / totalSlots) * 100) : 0;
    return { pct, publishedDays };
  }, [weeklyMenus, mealTypes]);

  const upcomingPublishedCount = useMemo(
    () => Array.from(publishedDatesSet).filter((d) => d > todayIso).length,
    [publishedDatesSet, todayIso]
  );

  const selectedDayMeals = useMemo(() => {
    const daySlots = dailyMenus[selectedDate] || {};
    return mealTypes.map((mt) => {
      const slot = daySlots[mt.id];
      const isPublished = slot?.status === 'Published';
      const items = isPublished
        ? (slot.itemIds || []).map((id) => foodItemsMap[id]).filter(Boolean)
        : [];
      return {
        mealType: mt,
        isPublished,
        items,
        notes: isPublished ? slot.notes : '',
      };
    });
  }, [dailyMenus, selectedDate, mealTypes, foodItemsMap]);

  const formattedSelectedDate = new Date(`${selectedDate}T00:00:00`).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const summaryCards = [
    {
      id: 'meal-types',
      title: 'Meal Types',
      value: mealTypes.length,
      caption: 'Daily hostel meal slots',
      icon: Utensils,
    },
    {
      id: 'todays-menu',
      title: "Today's Menu",
      value: todayPublishedItemsCount,
      caption: 'Published dishes today',
      icon: ClipboardList,
    },
    {
      id: 'weekly-menu',
      title: 'Weekly Menu',
      value: `${weeklyPublishedStats.pct}%`,
      caption: `${weeklyPublishedStats.publishedDays} of 7 days published`,
      icon: CalendarCheck2,
    },
    {
      id: 'upcoming-menus',
      title: 'Upcoming Menus',
      value: upcomingPublishedCount,
      caption: 'Days published ahead',
      icon: CalendarDays,
    },
  ];

  return (
    <div className="d-flex flex-column gap-4">
      {/* ROW 1: Unified 4-metric Summary Card (left 8) + Blue Weekly Schedule Card (right 4) */}
      <div className="row g-4 align-items-stretch">
        <div className="col-12 col-xl-8">
          <section className="row g-3 h-100" aria-label="Student Food Menu Summary">
            {summaryCards.map((card, idx) => (
              <div key={card.id} className="col-6 col-md-3">
                <div className="ta-card h-100 d-flex flex-column justify-content-center p-3">
                  <div className="d-flex align-items-center gap-2 text-muted mb-2" style={{ fontSize: '0.78rem', fontWeight: 500 }}>
                    <span
                      style={{
                        width: '7px',
                        height: '7px',
                        borderRadius: '9999px',
                        backgroundColor: idx === 0 ? '#1662e8' : idx === 1 ? '#16a34a' : idx === 2 ? '#f59e0b' : '#2563eb',
                        display: 'inline-block',
                        flexShrink: 0,
                      }}
                    />
                    <span className="text-truncate">{card.title}</span>
                  </div>
                  <div className="d-flex align-items-baseline gap-1 flex-wrap">
                    <span className="fs-4 fw-bold text-dark ta-tabular" style={{ letterSpacing: '-0.02em' }}>
                      {card.value}
                    </span>
                    <span className="text-muted" style={{ fontSize: '0.74rem' }}>
                      {idx === 0 ? 'slots' : idx === 1 ? 'dishes' : idx === 2 ? 'pub' : 'days'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </section>
        </div>

        <div className="col-12 col-xl-4">
          <button
            type="button"
            onClick={() => weeklySectionRef.current?.scrollIntoView({ behavior: 'smooth' })}
            className="ta-blue-action-card w-100 h-100"
          >
            <span className="ta-blue-action-icon">
              <CalendarDays size={16} strokeWidth={2.2} />
            </span>
            <span className="fw-semibold" style={{ fontSize: '0.88rem' }}>
              View Weekly Food Menu
            </span>
          </button>
        </div>
      </div>

      {/* ROW 2: Today's Food Menu (left 8) + Calendar & Upcoming (right 4) */}
      <div className="row g-4">
        <div className="col-12 col-xl-8">
          <section className="ta-card" aria-label="Today's Food Menu">
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-4">
              <div>
                <h2 className="h6 fw-semibold text-dark mb-0">
                  {isToday ? "Today's Food Menu" : 'Published Food Menu'}
                </h2>
                <div className="text-muted mt-1" style={{ fontSize: '0.8rem' }}>
                  {formattedSelectedDate}
                </div>
              </div>
              {!isToday && (
                <button type="button" onClick={() => onSelectDate(todayIso)} className="btn btn-sm btn-ta-outline">
                  Today
                </button>
              )}
            </div>

            <div className="d-flex flex-column gap-3">
              {selectedDayMeals.map(({ mealType, isPublished, items, notes }) => {
                const MealIcon = MEAL_ICON_MAP[mealType.icon] || Utensils;

                return (
                  <div key={mealType.id} className="ta-meal-card">
                    <div className="d-flex align-items-start justify-content-between gap-2 mb-2">
                      <div className="d-flex align-items-center gap-2">
                        <span
                          className="ta-stat-icon flex-shrink-0"
                          style={{ width: '36px', height: '36px' }}
                        >
                          <MealIcon size={17} strokeWidth={1.8} />
                        </span>
                        <div>
                          <h3 className="small fw-semibold text-dark mb-0">{mealType.name}</h3>
                          <div className="d-flex align-items-center gap-1 text-muted ta-tabular text-nowrap" style={{ fontSize: '0.73rem' }}>
                            <Clock size={11} className="flex-shrink-0" />
                            <span>{mealType.timeRange}</span>
                          </div>
                        </div>
                      </div>
                      <span className={`ta-pill ${isPublished ? 'ta-pill-success' : 'ta-pill-neutral'}`}>
                        {isPublished ? 'Published' : 'Not Published'}
                      </span>
                    </div>

                    {isPublished && items.length > 0 ? (
                      <div className="d-flex flex-wrap gap-2 mt-2">
                        {items.map((item) => (
                          <span key={item.id} className="ta-dish-chip">
                            <span>{item.name}</span>
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-muted small mb-0 mt-2">
                        Menu not published yet for this meal slot.
                      </p>
                    )}

                    {notes && (
                      <div className="text-muted mt-2" style={{ fontSize: '0.75rem' }}>
                        {notes}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        <div className="col-12 col-xl-4 d-flex flex-column gap-4">
          <Calendar
            selectedDate={selectedDate}
            onSelectDate={onSelectDate}
            scheduledDatesSet={publishedDatesSet}
          />

          <section className="ta-card" aria-label="Upcoming Published Menus">
            <h2 className="h6 fw-semibold text-dark mb-3">Upcoming Published Menus</h2>
            {Array.from(publishedDatesSet).filter((d) => d > todayIso).length === 0 ? (
              <p className="text-muted small mb-0">No upcoming published menus yet.</p>
            ) : (
              <div className="d-flex flex-column gap-2">
                {Array.from(publishedDatesSet)
                  .filter((d) => d > todayIso)
                  .sort()
                  .slice(0, 4)
                  .map((dateIso) => {
                    const dayMeals = dailyMenus[dateIso] || {};
                    const pubCount = Object.values(dayMeals).filter(
                      (m) => m?.status === 'Published' && (m.itemIds || []).length > 0
                    ).length;
                    const label = new Date(`${dateIso}T00:00:00`).toLocaleDateString('en-US', {
                      weekday: 'short',
                      month: 'short',
                      day: 'numeric',
                    });
                    return (
                      <button
                        key={dateIso}
                        type="button"
                        onClick={() => onSelectDate(dateIso)}
                        className="ta-schedule-item py-2 px-3 d-flex align-items-center justify-content-between"
                      >
                        <div>
                          <div className="small fw-semibold text-dark">{label}</div>
                          <div className="text-muted" style={{ fontSize: '0.74rem' }}>
                            {pubCount} published meals
                          </div>
                        </div>
                        <span className="ta-pill ta-pill-success">View</span>
                      </button>
                    );
                  })}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* ROW 3: Full-Width Weekly Food Menu */}
      <section ref={weeklySectionRef} className="ta-card" aria-label="Weekly Food Menu">
            <div className="mb-4">
              <h2 className="h6 fw-semibold text-dark mb-1">Weekly Food Menu</h2>
              <p className="text-muted small mb-0">Monday to Sunday published hostel meal schedule.</p>
            </div>

            {/* Desktop & Tablet Table */}
            <div className="d-none d-md-block ta-table-wrap">
              <table className="table ta-table" style={{ minWidth: '680px' }}>
                <thead>
                  <tr>
                    <th style={{ width: '130px' }}>Day</th>
                    {mealTypes.map((mt) => (
                      <th key={mt.id}>
                        <div>{mt.name}</div>
                        <div className="fw-normal text-muted ta-tabular" style={{ fontSize: '11px', marginTop: '2px' }}>
                          {mt.timeRange}
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {WEEKDAYS.map((day) => {
                    const isTodayRow = day === todayWeekdayName;
                    return (
                      <tr key={day} className={isTodayRow ? 'ta-today-row' : ''}>
                        <td className="fw-semibold text-dark">
                          <div className="d-flex align-items-center gap-2">
                            <span>{day}</span>
                            {isTodayRow && <span className="ta-pill ta-pill-brand">Today</span>}
                          </div>
                        </td>
                        {mealTypes.map((mt) => {
                          const slot = weeklyMenus[day]?.[mt.id];
                          const isPub = slot?.status === 'Published';
                          const items = isPub
                            ? (slot.itemIds || []).map((id) => foodItemsMap[id]).filter(Boolean)
                            : [];
                          return (
                            <td key={mt.id}>
                              {isPub && items.length > 0 ? (
                                <div className="d-flex flex-wrap gap-1">
                                  {items.map((it) => (
                                    <span key={it.id} className="ta-dish-chip" style={{ fontSize: '0.75rem', padding: '2px 8px' }}>
                                      <span>{it.name}</span>
                                    </span>
                                  ))}
                                </div>
                              ) : (
                                <span className="text-muted fst-italic" style={{ fontSize: '0.8rem' }}>
                                  Not published
                                </span>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Day Selector + Stacked Published Meals */}
            <div className="d-md-none">
              <div className="d-flex gap-1 overflow-auto pb-2 mb-3">
                {WEEKDAYS.map((day) => (
                  <button
                    key={day}
                    type="button"
                    onClick={() => setMobileWeekDay(day)}
                    className={`btn btn-sm flex-shrink-0 ${
                      mobileWeekDay === day ? 'btn-ta-primary' : 'btn-ta-outline'
                    }`}
                  >
                    {day.slice(0, 3)}
                  </button>
                ))}
              </div>
              <div className="d-flex flex-column gap-3">
                {mealTypes.map((mt) => {
                  const slot = weeklyMenus[mobileWeekDay]?.[mt.id];
                  const isPub = slot?.status === 'Published';
                  const items = isPub
                    ? (slot.itemIds || []).map((id) => foodItemsMap[id]).filter(Boolean)
                    : [];
                  return (
                    <div key={mt.id} className="ta-meal-card">
                      <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
                        <div>
                          <div className="small fw-semibold text-dark">{mt.name}</div>
                          <div className="text-muted ta-tabular" style={{ fontSize: '0.74rem' }}>
                            {mt.timeRange}
                          </div>
                        </div>
                        <span className={`ta-pill ${isPub ? 'ta-pill-success' : 'ta-pill-neutral'}`}>
                          {isPub ? 'Published' : 'Not Published'}
                        </span>
                      </div>
                      {isPub && items.length > 0 ? (
                        <div className="d-flex flex-wrap gap-2">
                          {items.map((it) => (
                            <span key={it.id} className="ta-dish-chip">
                              <span>{it.name}</span>
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="text-muted small mb-0">Menu not published yet.</p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
    </div>
  );
}
