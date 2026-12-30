import React, { useState } from 'react';
import { Utensils, CheckCircle2, Soup } from 'lucide-react';
import SectionCard from '../../shared/SectionCard';

const MEAL_DATA_BY_PERIOD = {
  Today: {
    mealsServed: 320,
    menu: 'Rice, Sambar, Vegetable',
    status: 'On Track',
  },
  Yesterday: {
    mealsServed: 312,
    menu: 'Chapati, Dal Tadka, Paneer',
    status: 'Completed',
  },
  'This Week': {
    mealsServed: 2180,
    menu: 'Weekly Rotating Menu',
    status: 'On Track',
  },
};

export default function FoodOverviewCard() {
  const [period, setPeriod] = useState('Today');
  const current = MEAL_DATA_BY_PERIOD[period] || MEAL_DATA_BY_PERIOD.Today;

  return (
    <SectionCard
      title="Food Management Overview"
      icon={Utensils}
      iconBg="#EFF6FF"
      iconColor="#2563EB"
      headerRight={
        <select
          className="admin-food-select"
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          aria-label="Select food overview period"
        >
          <option value="Today">Today</option>
          <option value="Yesterday">Yesterday</option>
          <option value="This Week">This Week</option>
        </select>
      }
    >
      <div key={period} className="admin-food-body hms-page-enter">
        <div className="admin-food-metric">
          <div className="admin-food-icon-circle">
            <Soup size={22} />
          </div>
          <div>
            <div className="admin-food-label">Meals Served</div>
            <div className="admin-food-value-lg">{current.mealsServed}</div>
          </div>
        </div>

        <div className="admin-food-divider" />

        <div className="admin-food-menu-block">
          <div className="admin-food-label">Today&apos;s Menu</div>
          <div className="admin-food-menu-text">{current.menu}</div>
        </div>

        <span className="hms-pill hms-pill-green">
          <CheckCircle2 size={14} />
          <span>{current.status}</span>
        </span>
      </div>

      {/* Subtle green bottom wave matching reference */}
      <svg
        className="admin-food-wave"
        viewBox="0 0 600 26"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M0,18 C140,26 290,4 450,15 C520,20 565,12 600,8 L600,26 L0,26 Z"
          fill="#ECFDF5"
        />
      </svg>
    </SectionCard>
  );
}
