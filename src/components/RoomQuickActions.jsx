import React from 'react';
import { BedDouble, Plus, ArrowRight } from 'lucide-react';

export default function RoomQuickActions({
  canAllocateBeds,
  canManageRooms,
  onAllocateBed,
  onAddRoom,
}) {
  const showBoth = canAllocateBeds && canManageRooms;
  const colClass = showBoth ? 'col-6' : 'col-12';

  const cardStyle = {
    background: 'linear-gradient(135deg, #1662e8 0%, #2563eb 55%, #1d4ed8 100%)',
    border: 'none',
    boxShadow: '0 8px 20px rgba(22, 98, 232, 0.24)',
    borderRadius: '10px',
    padding: '18px 20px',
    color: '#ffffff',
  };

  return (
    <section className="row g-3 h-100" aria-label="Room Quick Actions">
      {canAllocateBeds && (
        <div className={colClass}>
          <button
            type="button"
            onClick={onAllocateBed}
            className="rbm-action-banner w-100 h-100 d-flex align-items-center justify-content-between text-start"
            style={cardStyle}
          >
            <div className="d-flex flex-column gap-2">
              <span
                className="d-inline-flex align-items-center justify-content-center rounded-3"
                style={{
                  width: '36px',
                  height: '36px',
                  backgroundColor: 'rgba(255, 255, 255, 0.2)',
                }}
              >
                <BedDouble size={18} strokeWidth={2.2} />
              </span>
              <div>
                <div className="fw-bold" style={{ fontSize: '0.96rem' }}>
                  Allocate Bed
                </div>
                <div style={{ fontSize: '0.76rem', color: 'rgba(255,255,255,0.85)' }}>
                  Assign an available bed to a student
                </div>
              </div>
            </div>
            <span
              className="d-inline-flex align-items-center justify-content-center rounded-circle flex-shrink-0"
              style={{
                width: '32px',
                height: '32px',
                backgroundColor: 'rgba(255, 255, 255, 0.18)',
              }}
            >
              <ArrowRight size={16} />
            </span>
          </button>
        </div>
      )}

      {canManageRooms && (
        <div className={colClass}>
          <button
            type="button"
            onClick={onAddRoom}
            className="rbm-action-banner w-100 h-100 d-flex align-items-center justify-content-between text-start"
            style={cardStyle}
          >
            <div className="d-flex flex-column gap-2">
              <span
                className="d-inline-flex align-items-center justify-content-center rounded-3"
                style={{
                  width: '36px',
                  height: '36px',
                  backgroundColor: 'rgba(255, 255, 255, 0.2)',
                }}
              >
                <Plus size={19} strokeWidth={2.4} />
              </span>
              <div>
                <div className="fw-bold" style={{ fontSize: '0.96rem' }}>
                  Add Room
                </div>
                <div style={{ fontSize: '0.76rem', color: 'rgba(255,255,255,0.85)' }}>
                  Configure block, floor, capacity &amp; rent
                </div>
              </div>
            </div>
            <span
              className="d-inline-flex align-items-center justify-content-center rounded-circle flex-shrink-0"
              style={{
                width: '32px',
                height: '32px',
                backgroundColor: 'rgba(255, 255, 255, 0.18)',
              }}
            >
              <ArrowRight size={16} />
            </span>
          </button>
        </div>
      )}
    </section>
  );
}
