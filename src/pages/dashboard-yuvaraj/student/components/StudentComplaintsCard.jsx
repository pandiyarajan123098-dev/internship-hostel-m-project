import React from 'react';
import { AlertCircle } from 'lucide-react';
import SectionCard from '../../shared/SectionCard';

const STUDENT_COMPLAINTS = [
  { id: 1, title: 'Study lamp flickering in A-204', date: '27 Dec', status: 'In Progress' },
  { id: 2, title: 'Bathroom exhaust fan noise', date: '20 Dec', status: 'Resolved' },
];

export default function StudentComplaintsCard({
  complaints = STUDENT_COMPLAINTS,
  onViewComplaints,
}) {
  return (
    <SectionCard
      title="My Complaints"
      icon={AlertCircle}
      iconBg="#F3E8FF"
      iconColor="#8B5CF6"
      actionLabel={onViewComplaints ? 'View All' : undefined}
      onAction={onViewComplaints}
    >
      <div className="stu-list">
        {complaints.map((c) => (
          <div key={c.id} className="stu-list-item">
            <div>
              <div style={{ fontSize: '0.86rem', fontWeight: 600, color: '#172554' }}>
                {c.title}
              </div>
              <div style={{ fontSize: '0.75rem', color: '#64748B', marginTop: 2 }}>
                Submitted: {c.date}
              </div>
            </div>
            <span
              className={`hms-pill ${
                c.status === 'Resolved'
                  ? 'hms-pill-green'
                  : c.status === 'In Progress'
                  ? 'hms-pill-blue'
                  : 'hms-pill-purple'
              }`}
            >
              {c.status}
            </span>
          </div>
        ))}
      </div>
    </SectionCard>
  );
}
