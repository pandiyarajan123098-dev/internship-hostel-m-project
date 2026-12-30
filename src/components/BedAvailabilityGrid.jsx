import React, { useState } from 'react';
import { Building2, Layers } from 'lucide-react';
import { BED_STATUS, ROOM_TYPES } from '../data/roomBedData';

const BED_ICON_COLORS = {
  [BED_STATUS.AVAILABLE]: '#16a34a',
  [BED_STATUS.OCCUPIED]: '#1662e8',
  [BED_STATUS.RESERVED]: '#f59e0b',
  [BED_STATUS.MAINTENANCE]: '#ef4444',
};

function BedGlyph({ color, size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M2 5a1 1 0 0 1 2 0v14a1 1 0 1 1-2 0V5Z" fill={color} />
      <circle cx="7.5" cy="9.5" r="2" fill={color} />
      <path
        d="M10.5 8.5h8A3.5 3.5 0 0 1 22 12v7a1 1 0 1 1-2 0v-2.5H4v-3a1 1 0 0 1 1-1h5.5V8.5Z"
        fill={color}
      />
    </svg>
  );
}

function getTileBorderColor(roomBeds) {
  if (roomBeds.length === 0) return '#cbd5e1';
  if (roomBeds.every((b) => b.status === BED_STATUS.AVAILABLE)) return '#86efac';
  if (roomBeds.every((b) => b.status === BED_STATUS.MAINTENANCE)) return '#fca5a5';
  if (roomBeds.some((b) => b.status === BED_STATUS.OCCUPIED)) return '#93c5fd';
  if (roomBeds.some((b) => b.status === BED_STATUS.RESERVED)) return '#fcd34d';
  return '#cbd5e1';
}

export default function BedAvailabilityGrid({
  buildings = [],
  floors = [],
  rooms,
  bedsByRoom,
  studentsMap,
  canAllocateBeds,
  onSelectBed,
  onSelectRoom,
}) {
  const [selectedFloorByBuilding, setSelectedFloorByBuilding] = useState({});

  const visibleBuildings = buildings.filter((b) =>
    rooms.some((r) => r.buildingId === b.id)
  );

  if (visibleBuildings.length === 0) {
    return (
      <section className="ta-card text-center py-5 text-muted small" aria-label="Bed Availability Map">
        No rooms match the current filters. Try clearing filters.
      </section>
    );
  }

  return (
    <div className="d-flex flex-column gap-4">
      {visibleBuildings.map((building) => {
        const bFloors = floors
          .filter((f) => f.buildingId === building.id)
          .sort((a, b) => a.floorNumber - b.floorNumber);

        const activeFloorId =
          selectedFloorByBuilding[building.id] &&
          bFloors.some((f) => f.id === selectedFloorByBuilding[building.id])
            ? selectedFloorByBuilding[building.id]
            : bFloors[0]?.id;

        const floorRooms = rooms.filter(
          (r) => r.buildingId === building.id && (!activeFloorId || r.floorId === activeFloorId)
        );

        const sharingGroups = ROOM_TYPES.map((rt) => ({
          type: rt.label,
          rooms: floorRooms.filter((r) => r.roomType === rt.label),
        })).filter((g) => g.rooms.length > 0);

        return (
          <section
            key={building.id}
            className="ta-card p-3 p-sm-4"
            aria-label={`${building.name} Bed Map`}
          >
            {/* Header */}
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
              <div className="d-flex align-items-center gap-2">
                <span
                  className="d-inline-flex align-items-center justify-content-center rounded-2 flex-shrink-0"
                  style={{
                    width: '32px',
                    height: '32px',
                    backgroundColor: '#eff4ff',
                    color: '#1662e8',
                  }}
                >
                  <Building2 size={16} />
                </span>
                <div>
                  <h2 className="h5 fw-bold mb-0 text-dark">{building.name}</h2>
                  <p className="text-muted mb-0" style={{ fontSize: '0.75rem' }}>
                    Click any bed icon to view student or allocate
                  </p>
                </div>
              </div>

              {/* Status Legend */}
              <div className="d-flex flex-wrap align-items-center gap-3" style={{ fontSize: '0.74rem' }}>
                {Object.entries(BED_ICON_COLORS).map(([status, color]) => (
                  <span key={status} className="d-inline-flex align-items-center gap-1 text-muted">
                    <BedGlyph color={color} size={15} />
                    <span>{status}</span>
                  </span>
                ))}
              </div>
            </div>

            {/* Floor Tabs */}
            <div className="d-flex flex-wrap align-items-center gap-1 pb-2 mb-3 border-bottom" role="tablist">
              {bFloors.map((fl) => {
                const isActive = fl.id === activeFloorId;
                const count = rooms.filter(
                  (r) => r.buildingId === building.id && r.floorId === fl.id
                ).length;
                return (
                  <button
                    key={fl.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() =>
                      setSelectedFloorByBuilding((prev) => ({
                        ...prev,
                        [building.id]: fl.id,
                      }))
                    }
                    className="btn btn-sm border-0 px-3 py-1 fw-semibold"
                    style={{
                      backgroundColor: 'transparent',
                      color: isActive ? '#1662e8' : '#667085',
                      borderBottom: isActive ? '2px solid #1662e8' : '2px solid transparent',
                      borderRadius: 0,
                      fontSize: '0.82rem',
                    }}
                  >
                    <Layers size={13} className="me-1" />
                    {fl.label} ({count})
                  </button>
                );
              })}
            </div>

            {/* Sharing Category Boxes */}
            {sharingGroups.length === 0 ? (
              <div className="text-center py-4 text-muted small">
                No rooms on this floor match the current filters.
              </div>
            ) : (
              <div className="row g-3">
                {sharingGroups.map((group) => (
                  <div key={group.type} className="col-12 col-md-6 col-xl-4">
                    <div
                      className="p-3 rounded-3 h-100"
                      style={{ backgroundColor: '#fafbfc', border: '1px solid #e2e8f0' }}
                    >
                      <div className="d-flex align-items-center justify-content-between pb-2 mb-2 border-bottom">
                        <span className="fw-bold text-dark small">{group.type}</span>
                        <span className="text-muted" style={{ fontSize: '0.72rem' }}>
                          {group.rooms.length} {group.rooms.length === 1 ? 'room' : 'rooms'}
                        </span>
                      </div>

                      <div className="row g-2">
                        {group.rooms.map((room) => {
                          const roomBeds = bedsByRoom[room.id] || [];
                          const borderColor = getTileBorderColor(roomBeds);
                          const iconSize = roomBeds.length === 1 ? 26 : roomBeds.length === 2 ? 21 : 17;

                          return (
                            <div key={room.id} className="col-4">
                              <div
                                role={canAllocateBeds && onSelectRoom ? 'button' : undefined}
                                tabIndex={canAllocateBeds && onSelectRoom ? 0 : undefined}
                                onClick={
                                  canAllocateBeds && onSelectRoom
                                    ? () => onSelectRoom(room)
                                    : undefined
                                }
                                onKeyDown={
                                  canAllocateBeds && onSelectRoom
                                    ? (e) => {
                                        if (e.key === 'Enter' || e.key === ' ') {
                                          e.preventDefault();
                                          onSelectRoom(room);
                                        }
                                      }
                                    : undefined
                                }
                                title={`Click Room ${room.roomNumber} to view all beds & occupants`}
                                className="p-2 rounded-3 bg-white h-100 d-flex flex-column justify-content-between gap-1 rbm-hover-card"
                                style={{
                                  minHeight: '82px',
                                  border: `1.5px solid ${borderColor}`,
                                  cursor: canAllocateBeds && onSelectRoom ? 'pointer' : 'default',
                                }}
                              >
                                <span className="fw-semibold text-muted ta-tabular" style={{ fontSize: '0.75rem' }}>
                                  {room.roomNumber}
                                </span>

                                <div className="d-flex flex-wrap align-items-center justify-content-center gap-1 my-auto py-1">
                                  {roomBeds.map((bed) => {
                                    const student = bed.studentId ? studentsMap[bed.studentId] : null;
                                    const tooltip = student
                                      ? `Room ${room.roomNumber} • Bed ${bed.bedNumber}: ${student.name} (${bed.status})`
                                      : `Room ${room.roomNumber} • Bed ${bed.bedNumber}: ${bed.status}`;

                                    return (
                                      <button
                                        key={bed.id}
                                        type="button"
                                        title={tooltip}
                                        onClick={
                                          canAllocateBeds
                                            ? (e) => {
                                                e.stopPropagation();
                                                onSelectBed(bed, room);
                                              }
                                            : undefined
                                        }
                                        className="btn btn-sm p-0 border-0 bg-transparent rbm-bed-tile d-inline-flex align-items-center justify-content-center"
                                        style={{ cursor: canAllocateBeds ? 'pointer' : 'default' }}
                                      >
                                        <BedGlyph
                                          color={BED_ICON_COLORS[bed.status] || '#16a34a'}
                                          size={iconSize}
                                        />
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
