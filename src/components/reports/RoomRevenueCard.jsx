import React from 'react';
import { formatINRCompact } from '../../utils/feeFormat';

export default function RoomRevenueCard({ roomRev }) {
  if (!roomRev) return null;
  const colors = ['#1662E8', '#3B82F6', '#60A5FA'];

  return (
    <div className="ta-card p-4 h-100">
      <h2 className="h6 fw-semibold text-dark mb-1">Room Occupancy &amp; Revenue</h2>
      <p className="text-muted small mb-3">
        Total Rooms: <strong>{roomRev.totalRooms}</strong> · Occupied:{' '}
        <strong>
          {roomRev.occupiedRooms} ({roomRev.occupancyPct}%)
        </strong>{' '}
        · Available: <strong>{roomRev.availableRooms}</strong>
      </p>

      <div className="d-flex flex-column gap-3">
        {(roomRev.breakdown || []).map((b, i) => (
          <div key={b.roomType}>
            <div className="d-flex justify-content-between align-items-center small mb-1 gap-2">
              <span className="fw-semibold text-dark">
                {b.roomType}{' '}
                <span className="fw-normal text-muted" style={{ fontSize: '0.72rem' }}>
                  ({b.occupiedBeds}/{b.capacity} beds)
                </span>
              </span>
              <span className="d-inline-flex gap-2 hf-tabular">
                <span className="text-muted">{b.occupancyPct}%</span>
                <span className="fw-semibold text-dark">Rev: {formatINRCompact(b.revenue)}</span>
              </span>
            </div>
            <div className="hf-progress-track">
              <div
                className="hf-progress-fill"
                style={{ width: `${Math.min(100, b.occupancyPct)}%`, background: colors[i % 3] }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
