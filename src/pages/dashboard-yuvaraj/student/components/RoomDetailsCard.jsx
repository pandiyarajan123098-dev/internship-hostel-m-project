import React from 'react';
import { BedDouble, Users } from 'lucide-react';
import SectionCard from '../../shared/SectionCard';

export default function RoomDetailsCard({
  roomNumber = 'A-204',
  bedNumber = 'Bed B2',
  block = 'Block A (2nd Floor)',
  roommates = [
    { name: 'Rohan Kulkarni', bed: 'Bed B1', course: 'B.Tech CSE' },
    { name: 'Aditya Nair', bed: 'Bed B3', course: 'B.Tech ECE' },
  ],
}) {
  return (
    <SectionCard
      title="My Room Details"
      icon={BedDouble}
      iconBg="#EFF6FF"
      iconColor="#2563EB"
    >
      <div className="stu-info-grid">
        <div className="stu-info-box">
          <div className="stu-info-label">Room Number</div>
          <div className="stu-info-val">{roomNumber}</div>
        </div>
        <div className="stu-info-box">
          <div className="stu-info-label">Bed Number</div>
          <div className="stu-info-val">{bedNumber}</div>
        </div>
        <div className="stu-info-box" style={{ gridColumn: '1 / -1' }}>
          <div className="stu-info-label">Hostel Block</div>
          <div className="stu-info-val">{block}</div>
        </div>
      </div>

      <div
        style={{
          fontSize: '0.8rem',
          fontWeight: 600,
          color: '#64748B',
          marginBottom: 8,
          display: 'flex',
          alignItems: 'center',
          gap: 6,
        }}
      >
        <Users size={14} />
        <span>Roommates</span>
      </div>

      <div className="stu-roommates-list">
        {roommates.map((mate) => (
          <div key={mate.name} className="stu-roommate-row">
            <div>
              <span style={{ fontWeight: 600, color: '#172554' }}>{mate.name}</span>
              <span style={{ color: '#64748B', marginLeft: 8, fontSize: '0.78rem' }}>
                {mate.course}
              </span>
            </div>
            <span className="hms-pill hms-pill-blue">{mate.bed}</span>
          </div>
        ))}
      </div>
    </SectionCard>
  );
}
