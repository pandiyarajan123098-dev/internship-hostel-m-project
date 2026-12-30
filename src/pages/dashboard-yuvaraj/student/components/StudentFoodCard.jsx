import React from 'react';
import { Utensils } from 'lucide-react';
import SectionCard from '../../shared/SectionCard';

export default function StudentFoodCard({
  breakfast = 'Idli, Vada, Sambar, Coffee',
  lunch = 'Rice, Sambar, Vegetable, Curd',
  dinner = 'Chapati, Dal Tadka, Paneer Curry',
}) {
  return (
    <SectionCard
      title="Today's Food Overview"
      icon={Utensils}
      iconBg="#ECFDF5"
      iconColor="#10B981"
    >
      <div className="stu-meal-list">
        <div className="stu-meal-card">
          <div className="stu-meal-time">Breakfast • 7:30 - 9:30 AM</div>
          <div className="stu-meal-items">{breakfast}</div>
        </div>

        <div className="stu-meal-card">
          <div className="stu-meal-time">Lunch • 12:30 - 2:30 PM</div>
          <div className="stu-meal-items">{lunch}</div>
        </div>

        <div className="stu-meal-card">
          <div className="stu-meal-time">Dinner • 7:30 - 9:30 PM</div>
          <div className="stu-meal-items">{dinner}</div>
        </div>
      </div>
    </SectionCard>
  );
}
