import React from 'react';
import { DoorOpen, BedDouble, UserCheck, CheckCircle2 } from 'lucide-react';

export default function RoomSummaryCard({
  totalRooms,
  totalBeds,
  occupiedBeds,
  availableBeds,
}) {
  const occupancyPct = totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0;
  const availablePct = totalBeds > 0 ? Math.round((availableBeds / totalBeds) * 100) : 0;

  const metrics = [
    {
      id: 'total-rooms',
      label: 'Total Rooms',
      value: totalRooms,
      unit: 'rooms',
      badgeText: 'Active blocks',
      icon: DoorOpen,
      iconBg: '#eff4ff',
      iconColor: '#1662e8',
      pillBg: '#eff4ff',
      pillColor: '#1662e8',
    },
    {
      id: 'total-beds',
      label: 'Total Beds',
      value: totalBeds,
      unit: 'beds',
      badgeText: 'Hostel capacity',
      icon: BedDouble,
      iconBg: '#eef2ff',
      iconColor: '#4f46e5',
      pillBg: '#eef2ff',
      pillColor: '#4f46e5',
    },
    {
      id: 'occupied-beds',
      label: 'Occupied Beds',
      value: occupiedBeds,
      unit: 'assigned',
      badgeText: `${occupancyPct}% occupied`,
      icon: UserCheck,
      iconBg: '#fef3c7',
      iconColor: '#d97706',
      pillBg: '#fef3c7',
      pillColor: '#b45309',
    },
    {
      id: 'available-beds',
      label: 'Available Beds',
      value: availableBeds,
      unit: 'ready',
      badgeText: `${availablePct}% free`,
      icon: CheckCircle2,
      iconBg: '#dcfce7',
      iconColor: '#16a34a',
      pillBg: '#dcfce7',
      pillColor: '#15803d',
    },
  ];

  return (
    <section className="row g-3 h-100" aria-label="Room & Bed Summary">
      {metrics.map((m) => {
        const Icon = m.icon;
        return (
          <div key={m.id} className="col-6 col-md-3">
            <div className="ta-card rbm-hover-card h-100 d-flex flex-column justify-content-between p-3">
              <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
                <span className="text-muted text-truncate" style={{ fontSize: '0.78rem', fontWeight: 600 }}>
                  {m.label}
                </span>
                <span
                  className="d-inline-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                  style={{
                    width: '32px',
                    height: '32px',
                    backgroundColor: m.iconBg,
                    color: m.iconColor,
                  }}
                >
                  <Icon size={16} strokeWidth={2.2} />
                </span>
              </div>

              <div className="d-flex align-items-baseline gap-1 flex-wrap mb-2">
                <span className="fs-3 fw-bold text-dark ta-tabular" style={{ letterSpacing: '-0.025em', lineHeight: 1.1 }}>
                  {m.value}
                </span>
                <span className="text-muted" style={{ fontSize: '0.75rem' }}>
                  {m.unit}
                </span>
              </div>

              <span
                className="align-self-start px-2 py-0 rounded-pill fw-semibold"
                style={{
                  fontSize: '0.7rem',
                  lineHeight: '20px',
                  backgroundColor: m.pillBg,
                  color: m.pillColor,
                }}
              >
                {m.badgeText}
              </span>
            </div>
          </div>
        );
      })}
    </section>
  );
}
