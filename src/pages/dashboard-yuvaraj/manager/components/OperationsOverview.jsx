import React from 'react';
import { UserPlus, BedDouble, ArrowLeftRight } from 'lucide-react';
import SectionCard from '../../shared/SectionCard';

const RECENT_REGISTRATIONS = [
  { id: 1, name: 'Karan Verma', course: 'B.Tech CSE • Year 2', room: 'Block A - 204', status: 'Allocated' },
  { id: 2, name: 'Sneha Nair', course: 'B.Sc Data Science • Year 1', room: 'Block C - 112', status: 'Pending Bed' },
  { id: 3, name: 'Rahul Iyer', course: 'MBA • Year 1', room: 'Block B - 308', status: 'Allocated' },
];

const ROOM_BLOCKS = [
  { block: 'Block A', occupied: 36, total: 40 },
  { block: 'Block B', occupied: 32, total: 40 },
  { block: 'Block C', occupied: 28, total: 40 },
];

const CHECKIN_LOGS = [
  { id: 1, student: 'Ananya Rao', room: 'C-105', type: 'Check-in', time: '09:15 AM' },
  { id: 2, student: 'Vikram Singh', room: 'A-210', type: 'Check-out', time: '10:40 AM' },
  { id: 3, student: 'Deepak Joshi', room: 'B-118', type: 'Check-in', time: '11:25 AM' },
];

export default function OperationsOverview({ onNavigate }) {
  const [animatedFill, setAnimatedFill] = React.useState(false);

  React.useEffect(() => {
    const id = requestAnimationFrame(() => setAnimatedFill(true));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <>
      <div className="hms-row-equal">
        {/* Recent Student Registrations */}
        <SectionCard
          title="Recent Student Registrations"
          icon={UserPlus}
          iconBg="#EFF6FF"
          iconColor="#2563EB"
          actionLabel="View All"
          onAction={() => onNavigate('students')}
        >
          <div className="mgr-list">
            {RECENT_REGISTRATIONS.map((student) => (
              <div key={student.id} className="mgr-list-item">
                <div>
                  <div className="mgr-item-title">{student.name}</div>
                  <div className="mgr-item-sub">
                    {student.course} • {student.room}
                  </div>
                </div>
                <span
                  className={`hms-pill ${
                    student.status === 'Allocated' ? 'hms-pill-green' : 'hms-pill-orange'
                  }`}
                >
                  {student.status}
                </span>
              </div>
            ))}
          </div>
        </SectionCard>

        {/* Student Check-in & Check-out */}
        <SectionCard
          title="Student Check-in & Check-out"
          icon={ArrowLeftRight}
          iconBg="#ECFDF5"
          iconColor="#10B981"
          actionLabel="Full Log"
          onAction={() => onNavigate('students')}
        >
          <div className="mgr-list">
            {CHECKIN_LOGS.map((entry) => (
              <div key={entry.id} className="mgr-list-item">
                <div>
                  <div className="mgr-item-title">{entry.student}</div>
                  <div className="mgr-item-sub">
                    Room {entry.room} • {entry.time}
                  </div>
                </div>
                <span
                  className={`hms-pill ${
                    entry.type === 'Check-in' ? 'hms-pill-green' : 'hms-pill-blue'
                  }`}
                >
                  {entry.type}
                </span>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>

      {/* Room Allocation Overview */}
      <SectionCard
        title="Room Allocation Overview"
        icon={BedDouble}
        iconBg="#F3E8FF"
        iconColor="#8B5CF6"
        actionLabel="Manage Rooms"
        onAction={() => onNavigate('rooms')}
      >
        <div className="mgr-block-grid">
          {ROOM_BLOCKS.map((item) => {
            const pct = Math.round((item.occupied / item.total) * 100);
            const [animatedFill, setAnimatedFill] = React.useState(false);

  React.useEffect(() => {
    const id = requestAnimationFrame(() => setAnimatedFill(true));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
              <div key={item.block} className="mgr-block-box">
                <div className="mgr-block-name">{item.block}</div>
                <div className="mgr-block-nums">
                  {item.occupied} / {item.total} Beds
                </div>
                <div className="mgr-progress-track">
                  <div
                    className="mgr-progress-fill"
                    style={{ width: animatedFill ? `${pct}%` : '0%' }}
                  />
                </div>
                <div className="mgr-item-sub" style={{ marginTop: 6 }}>
                  {item.total - item.occupied} beds available ({pct}% occupied)
                </div>
              </div>
            );
          })}
        </div>
      </SectionCard>
    </>
  );
}
