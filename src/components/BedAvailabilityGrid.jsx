import React from 'react';
import { BedDouble } from 'lucide-react';
import { BED_STATUS } from '../data/roomBedData';

const STATUS_STYLES = {
  [BED_STATUS.AVAILABLE]: {
    bar: '#16a34a',
    icon: '#16a34a',
    dot: '#16a34a',
    subText: '#15803d',
  },
  [BED_STATUS.OCCUPIED]: {
    bar: '#1662e8',
    icon: '#1662e8',
    dot: '#1662e8',
    subText: '#1d4ed8',
  },
  [BED_STATUS.RESERVED]: {
    bar: '#f59e0b',
    icon: '#d97706',
    dot: '#f59e0b',
    subText: '#b45309',
  },
  [BED_STATUS.MAINTENANCE]: {
    bar: '#ef4444',
    icon: '#dc2626',
    dot: '#ef4444',
    subText: '#b91c1c',
  },
};

function getRoomStatusBadge(roomBeds) {
  if (roomBeds.length === 0) {
    return { label: 'No Beds', bg: '#f1f5f9', color: '#475467' };
  }
  const occupied = roomBeds.filter((b) => b.status === BED_STATUS.OCCUPIED).length;
  const available = roomBeds.filter((b) => b.status === BED_STATUS.AVAILABLE).length;
  if (available === roomBeds.length) {
    return { label: 'Available', bg: '#dcfce7', color: '#15803d' };
  }
  if (occupied === roomBeds.length) {
    return { label: 'Full', bg: '#dbeafe', color: '#1d4ed8' };
  }
  return { label: 'Partly Occupied', bg: '#ffedd5', color: '#9a3412' };
}

export default function BedAvailabilityGrid({
  rooms,
  bedsByRoom,
  buildingsMap,
  floorsMap,
  studentsMap,
  canAllocateBeds,
  onSelectBed,
  onAllocateRoom,
}) {
  const groupedFloors = React.useMemo(() => {
    const groups = new Map();
    rooms.forEach((room) => {
      const building = buildingsMap[room.buildingId]?.name || 'Hostel';
      const floor = floorsMap[room.floorId]?.label || 'Floor';
      const key = `${room.buildingId}::${room.floorId}`;
      if (!groups.has(key)) {
        groups.set(key, {
          key,
          title: `${building} — ${floor}`,
          rooms: [],
        });
      }
      groups.get(key).rooms.push(room);
    });
    return Array.from(groups.values());
  }, [rooms, buildingsMap, floorsMap]);

  return (
    <section className="ta-card h-100 d-flex flex-column" aria-label="Bed Availability Map">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
        <div>
          <h2 className="h6 fw-semibold mb-0 text-dark">Bed Availability Map</h2>
          <p className="text-muted small mb-0">
            Click any bed card to allocate, transfer, check out, or update maintenance status.
          </p>
        </div>

        {/* Status Legend */}
        <div className="d-flex flex-wrap align-items-center gap-3" style={{ fontSize: '0.75rem' }}>
          {Object.entries(STATUS_STYLES).map(([status, st]) => (
            <span key={status} className="d-inline-flex align-items-center gap-1 text-muted">
              <span
                style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '9999px',
                  backgroundColor: st.dot,
                  display: 'inline-block',
                }}
              />
              {status}
            </span>
          ))}
        </div>
      </div>

      {groupedFloors.length === 0 ? (
        <div className="text-center py-5 text-muted small">
          No rooms match the current filters. Try clearing filters or add a new room.
        </div>
      ) : (
        <div className="d-flex flex-column gap-4">
          {groupedFloors.map((group) => {
            const floorBeds = group.rooms.flatMap((r) => bedsByRoom[r.id] || []);
            const floorAvail = floorBeds.filter((b) => b.status === BED_STATUS.AVAILABLE).length;
            const floorOcc = floorBeds.filter((b) => b.status === BED_STATUS.OCCUPIED).length;

            return (
              <div key={group.key}>
                <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3 pb-2 border-bottom">
                  <div className="d-flex align-items-center gap-2">
                    <span
                      style={{
                        width: '4px',
                        height: '18px',
                        borderRadius: '4px',
                        backgroundColor: '#1662e8',
                        display: 'inline-block',
                      }}
                    />
                    <span className="fw-bold text-dark small">{group.title}</span>
                    <span className="badge rounded-pill text-bg-light border text-muted">
                      {group.rooms.length} {group.rooms.length === 1 ? 'Room' : 'Rooms'}
                    </span>
                  </div>
                  <div className="d-flex align-items-center gap-2" style={{ fontSize: '0.73rem' }}>
                    <span
                      className="px-2 py-0 rounded-pill fw-semibold"
                      style={{ backgroundColor: '#dcfce7', color: '#15803d', lineHeight: '20px' }}
                    >
                      {floorAvail} Available
                    </span>
                    <span
                      className="px-2 py-0 rounded-pill fw-semibold"
                      style={{ backgroundColor: '#dbeafe', color: '#1d4ed8', lineHeight: '20px' }}
                    >
                      {floorOcc} Occupied
                    </span>
                  </div>
                </div>

                <div className="row g-3">
                  {group.rooms.map((room) => {
                    const roomBeds = bedsByRoom[room.id] || [];
                    const badge = getRoomStatusBadge(roomBeds);
                    const occInRoom = roomBeds.filter((b) => b.status === BED_STATUS.OCCUPIED).length;
                    const availInRoom = roomBeds.filter((b) => b.status === BED_STATUS.AVAILABLE).length;
                    const buildingName = buildingsMap[room.buildingId]?.name || 'Block';
                    const floorName = floorsMap[room.floorId]?.label || 'Floor';

                    return (
                      <div key={room.id} className="col-12 col-md-6 col-xl-4">
                        <div
                          className="rbm-hover-card p-3 rounded-3 h-100 d-flex flex-column justify-content-between gap-3 bg-white"
                          style={{
                            border: '1px solid #e2e8f0',
                            boxShadow: '0 2px 10px rgba(15, 23, 42, 0.04)',
                          }}
                        >
                          {/* Header: Room No + Location/Type + Status Pill */}
                          <div className="d-flex flex-wrap align-items-start justify-content-between gap-2 pb-2 border-bottom">
                            <div className="min-w-0">
                              <h3 className="h6 fw-bold text-dark mb-1">
                                Room {room.roomNumber}
                              </h3>
                              <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                                {buildingName} &bull; {floorName} &bull; {room.roomType}
                              </div>
                            </div>
                            <span
                              className="px-2 py-0 rounded-pill fw-semibold flex-shrink-0"
                              style={{
                                fontSize: '0.72rem',
                                lineHeight: '22px',
                                backgroundColor: badge.bg,
                                color: badge.color,
                              }}
                            >
                              {badge.label}
                            </span>
                          </div>

                          {/* Bed Availability Header + Segmented Status Bar */}
                          <div>
                            <div className="d-flex align-items-center justify-content-between mb-2">
                              <span className="small fw-bold text-dark">Bed availability</span>
                              <span className="text-muted ta-tabular" style={{ fontSize: '0.75rem' }}>
                                {occInRoom} / {roomBeds.length} occupied
                              </span>
                            </div>

                            {/* Segmented Bar: 1 colored segment per bed */}
                            <div className="d-flex gap-1 mb-3">
                              {roomBeds.map((bed) => {
                                const st = STATUS_STYLES[bed.status] || STATUS_STYLES[BED_STATUS.AVAILABLE];
                                return (
                                  <div
                                    key={`seg-${bed.id}`}
                                    title={`Bed ${bed.bedNumber}: ${bed.status}`}
                                    style={{
                                      flex: 1,
                                      height: '5px',
                                      borderRadius: '9999px',
                                      backgroundColor: st.bar,
                                    }}
                                  />
                                );
                              })}
                            </div>

                            {/* 2-Column Bed Sub-Cards */}
                            <div className="row g-2">
                              {roomBeds.map((bed) => {
                                const st = STATUS_STYLES[bed.status] || STATUS_STYLES[BED_STATUS.AVAILABLE];
                                const student = bed.studentId ? studentsMap[bed.studentId] : null;
                                const subLabel = student
                                  ? `${student.name.split(' ')[0]} · Occupied`
                                  : bed.status;

                                return (
                                  <div key={bed.id} className="col-6">
                                    <button
                                      type="button"
                                      onClick={canAllocateBeds ? () => onSelectBed(bed, room) : undefined}
                                      className="w-100 text-start p-2 rounded-3 rbm-bed-tile border-0"
                                      style={{
                                        backgroundColor: '#f3f5f8',
                                        cursor: canAllocateBeds ? 'pointer' : 'default',
                                      }}
                                    >
                                      <div className="d-flex align-items-center gap-1 mb-1">
                                        <BedDouble size={15} style={{ color: st.icon, flexShrink: 0 }} />
                                        <span className="fw-bold text-dark" style={{ fontSize: '0.84rem' }}>
                                          Bed {bed.bedNumber}
                                        </span>
                                      </div>
                                      <div
                                        className="text-truncate"
                                        style={{
                                          fontSize: '0.72rem',
                                          color: student ? '#475467' : st.subText,
                                          fontWeight: 500,
                                        }}
                                      >
                                        {subLabel}
                                      </div>
                                    </button>
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          {/* Footer: Facilities */}
                          <div className="pt-2 border-top">
                            <span className="text-muted d-block" style={{ fontSize: '0.73rem' }}>
                              {(room.facilities || []).length > 0
                                ? room.facilities.join(' · ')
                                : 'Standard amenities'}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
