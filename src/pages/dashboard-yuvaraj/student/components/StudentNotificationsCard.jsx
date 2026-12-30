import React from 'react';
import { Bell } from 'lucide-react';
import SectionCard from '../../shared/SectionCard';

const NOTICES = [
  {
    id: 1,
    category: 'Fee Reminder',
    message: 'Semester balance of ₹12,000 is due by 15 Jan.',
    tone: 'hms-pill-orange',
  },
  {
    id: 2,
    category: 'Hostel Announcement',
    message: 'Biometric attendance window is open until 10:00 PM daily.',
    tone: 'hms-pill-blue',
  },
  {
    id: 3,
    category: 'Food Update',
    message: 'Special Sunday lunch menu updated for this weekend.',
    tone: 'hms-pill-green',
  },
  {
    id: 4,
    category: 'Important Notice',
    message: 'Water tank maintenance scheduled tomorrow 2:00 PM - 3:30 PM.',
    tone: 'hms-pill-purple',
  },
];

export default function StudentNotificationsCard() {
  return (
    <SectionCard
      title="Notifications & Notices"
      icon={Bell}
      iconBg="#FFF7ED"
      iconColor="#F97316"
    >
      <div className="stu-list">
        {NOTICES.map((notice) => (
          <div key={notice.id} className="stu-list-item">
            <div style={{ fontSize: '0.84rem', color: '#172554', fontWeight: 500 }}>
              {notice.message}
            </div>
            <span className={`hms-pill ${notice.tone}`} style={{ flexShrink: 0 }}>
              {notice.category}
            </span>
          </div>
        ))}
      </div>
    </SectionCard>
  );
}
