import React from 'react';
import { BedDouble } from 'lucide-react';
import { BED_STATUS } from '../data/roomBedData';

const STATUS_STYLES = {
  [BED_STATUS.AVAILABLE]: {
    bg: '#16a34a',
    border: '#15803d',
    text: '#ffffff',
    dot: '#16a34a',
  },
  [BED_STATUS.OCCUPIED]: {
    bg: '#1662e8',
    border: '#1152c7',
    text: '#ffffff',
    dot: '#1662e8',
  },
  [BED_STATUS.RESERVED]: {
    bg: '#f59e0b',
    border: '#d97706',
    text: '#ffffff',
    dot: '#f59e0b',
  },
  [BED_STATUS.MAINTENANCE]: {
    bg: '#ef4444',
    border: '#dc2626',
    text: '#ffffff',
    dot: '#ef4444',
  },
};

function getRoomStatusBadge(roomBeds) {
  if (roomBeds.length === 0) return { label: 'No Beds', bg: '#f2f4f7', color: '#475467', border: '#d0d5dd' };
  const occupied = roomBeds.filter((b) => b.status === BED_STATUS.OCCUPIED).length;
  const available = roomBeds.filter((b) => b.status === BED_STATUS.AVAILABLE).length;
  if (available === roomBeds.length) {
    return { label: 'Available', bg: '#dcfce7', color: '#15803d', border: '#86efac' };
  }
  if (occupied === roomBeds.length) {
    return { label: 'Full', bg: '#dbeafe', color: '#1d4ed8', border: '#93c5fd' };
  }
  return { label: 'Partly Occupied', bg: '#fef3c7', color: '#b45309', border: '#fcd34d' };
}

export default function BedAvailabilityGrid({
  rooms,
  bedsByRoom,
  buildingsMap,
  floorsMap,
  studentsMap,
  canAllocateBeds,
  onSelectBed,
}) {
  // Group rooms by building + floor label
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
            {canAllocateBeds
              ? 'Click any bed tile to allocate, transfer, check out, or update maintenance status.'
              : 'Live read-only view of room and bed occupancy across blocks.'}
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
                <div
                  className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3 pb-2 border-bottom"
                >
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
                    const occPct = roomBeds.length > 0 ? Math.round((occInRoom / roomBeds.length) * 100) : 0;

                    return (
                      <div key={room.id} className="col-12 col-md-6">
                        <div
                          className="rbm-hover-card p-3 rounded-3 h-100 d-flex flex-column justify-content-between gap-2"
                          style={{
                            backgroundColor: '#ffffff',
                            border: '1px solid #e2e8f0',
                            boxShadow: '0 2px 8px rgba(15, 23, 42, 0.04)',
                          }}
                        >
                          <div className="d-flex align-items-start justify-content-between gap-2">
                            <div>
                              <div className="fw-bold text-dark small">
                                Room {room.roomNumber}
                              </div>
                              <div className="text-muted" style={{ fontSize: '0.74rem' }}>
                                {room.roomType}
                              </div>
                            </div>
                            <span
                              className="px-2 py-1 rounded-pill fw-semibold flex-shrink-0"
                              style={{
                                fontSize: '0.7rem',
                                backgroundColor: badge.bg,
                                color: badge.color,
                                border: `1px solid ${badge.border}`,
                              }}
                            >
                              {badge.label}
                            </span>
                          </div>

                          {(room.facilities || []).length > 0 && (
                            <div className="d-flex flex-wrap gap-1">
                              {room.facilities.map((fac) => (
                                <span
                                  key={fac}
                                  className="px-2 py-0 rounded-2 bg-light border text-muted text-nowrap"
                                  style={{ fontSize: '0.68rem', lineHeight: '19px' }}
                                >
                                  {fac}
                                </span>
                              ))}
                            </div>
                          )}

                          <div className="d-flex flex-wrap gap-2 my-1">
                            {roomBeds.map((bed) => {
                              const st = STATUS_STYLES[bed.status] || STATUS_STYLES[BED_STATUS.AVAILABLE];
                              const student = bed.studentId ? studentsMap[bed.studentId] : null;
                              const tooltip = student
                                ? `Bed ${bed.bedNumber}: ${student.name} (${bed.status})`
                                : `Bed ${bed.bedNumber}: ${bed.status}`;

                              return (
                                <button
                                  key={bed.id}
                                  type="button"
                                  title={tooltip}
                                  onClick={canAllocateBeds ? () => onSelectBed(bed, room) : undefined}
                                  className="btn btn-sm rbm-bed-tile d-inline-flex align-items-center gap-1 px-2 py-1 fw-semibold"
                                  style={{
                                    backgroundColor: st.bg,
                                    border: `1px solid ${st.border}`,
                                    color: st.text,
                                    borderRadius: '7px',
                                    fontSize: '0.76rem',
                                    minWidth: student ? 'auto' : '56px',
                                    justifyContent: 'center',
                                    boxShadow: '0 2px 4px rgba(15, 23, 42, 0.1)',
                                    cursor: canAllocateBeds ? 'pointer' : 'default',
                                  }}
                                >
                                  <BedDouble size={13} />
                                  <span>
                                    {bed.bedNumber}
                                    {student ? ` • ${student.name.split(' ')[0]}` : ''}
                                  </span>
                                </button>
                              );
                            })}
                          </div>

                          <div className="progress" style={{ height: '4px', backgroundColor: '#f1f5f9' }}>
                            <div
                              className="progress-bar"
                              style={{ width: `${occPct}%`, backgroundColor: '#1662e8' }}
                            />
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
