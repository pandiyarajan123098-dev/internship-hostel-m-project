import React, { useState } from 'react';
import { Plus, DoorOpen, Layers, Building2, Pencil, Trash2 } from 'lucide-react';
import { BED_STATUS } from '../data/roomBedData';

const BED_CHIP_STYLES = {
  [BED_STATUS.AVAILABLE]: { bg: '#16a34a', border: '#15803d', color: '#ffffff' },
  [BED_STATUS.OCCUPIED]: { bg: '#1662e8', border: '#1152c7', color: '#ffffff' },
  [BED_STATUS.RESERVED]: { bg: '#f59e0b', border: '#d97706', color: '#ffffff' },
  [BED_STATUS.MAINTENANCE]: { bg: '#ef4444', border: '#dc2626', color: '#ffffff' },
};

function getRoomAccent(roomBeds) {
  if (roomBeds.length === 0) {
    return { bg: '#f1f5f9', color: '#475467', label: '0 Beds' };
  }
  const occ = roomBeds.filter((b) => b.status === BED_STATUS.OCCUPIED).length;
  if (occ === roomBeds.length) {
    return { bg: '#eff4ff', color: '#1662e8', label: `Filled • ${occ}/${roomBeds.length}` };
  }
  if (occ > 0) {
    return { bg: '#fef3c7', color: '#b45309', label: `Partial • ${occ}/${roomBeds.length}` };
  }
  return { bg: '#dcfce7', color: '#15803d', label: `Empty • 0/${roomBeds.length}` };
}

export default function BuildingFloorRoomGrid({
  buildings,
  floors,
  rooms,
  bedsByRoom,
  canManageRooms,
  onAddRoom,
  onAddFloor,
  onSelectRoom,
  onDeleteRoom,
}) {
  const [selectedFloorByBuilding, setSelectedFloorByBuilding] = useState({});
  const [selectedTypeByBuilding, setSelectedTypeByBuilding] = useState({});

  const typeTabs = [
    { id: 'all', label: 'All Rooms' },
    { id: 'Single Room', label: 'Single' },
    { id: '2-Sharing (Double)', label: '2-Sharing' },
    { id: '3-Sharing (Triple)', label: '3-Sharing' },
    { id: '4-Sharing (Quad)', label: '4-Sharing' },
    { id: '6-Sharing Dormitory', label: 'Dormitory' },
  ];

  return (
    <div className="d-flex flex-column gap-4">
      {buildings.map((building) => {
        const bFloors = floors
          .filter((f) => f.buildingId === building.id)
          .sort((a, b) => a.floorNumber - b.floorNumber);

        const activeFloorId =
          selectedFloorByBuilding[building.id] &&
          bFloors.some((f) => f.id === selectedFloorByBuilding[building.id])
            ? selectedFloorByBuilding[building.id]
            : bFloors[0]?.id;

        const activeType = selectedTypeByBuilding[building.id] || 'all';

        const floorRooms = rooms.filter((r) => {
          if (r.buildingId !== building.id) return false;
          if (activeFloorId && r.floorId !== activeFloorId) return false;
          if (activeType !== 'all' && r.roomType !== activeType) return false;
          return true;
        });

        return (
          <section
            key={building.id}
            className="ta-card p-3 p-sm-4"
            aria-label={`${building.name} Rooms`}
          >
            {/* Building Header */}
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
                <h2 className="h5 fw-bold mb-0 text-dark">{building.name}</h2>
              </div>

              {/* Responsive Room Type Filter Tabs */}
              <div
                className="d-flex flex-wrap rounded-2 overflow-hidden border"
                role="tablist"
                aria-label={`${building.name} Room Types`}
              >
                {typeTabs.map((tab) => {
                  const isActive = activeType === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() =>
                        setSelectedTypeByBuilding((prev) => ({
                          ...prev,
                          [building.id]: tab.id,
                        }))
                      }
                      className="btn btn-sm border-0 rounded-0 px-2 px-sm-3 py-1 fw-semibold"
                      style={{
                        backgroundColor: isActive ? '#1662e8' : '#ffffff',
                        color: isActive ? '#ffffff' : '#475467',
                        fontSize: '0.75rem',
                      }}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Floor Tabs Strip + Add Floor */}
            <div
              className="d-flex flex-wrap align-items-center justify-content-between gap-2 px-3 py-2 rounded-3 mb-3"
              style={{ backgroundColor: '#fafbfc', border: '1px solid var(--ta-border)' }}
            >
              <div className="d-flex flex-wrap align-items-center gap-1" role="tablist">
                {bFloors.map((fl) => {
                  const isActive = fl.id === activeFloorId;
                  const floorRoomCount = rooms.filter(
                    (r) =>
                      r.buildingId === building.id &&
                      r.floorId === fl.id &&
                      (activeType === 'all' || r.roomType === activeType)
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
                      className="btn btn-sm border-0 px-3 py-1 fw-semibold position-relative"
                      style={{
                        backgroundColor: 'transparent',
                        color: isActive ? '#1662e8' : '#667085',
                        borderBottom: isActive ? '2px solid #1662e8' : '2px solid transparent',
                        borderRadius: 0,
                        fontSize: '0.82rem',
                      }}
                    >
                      <Layers size={13} className="me-1" />
                      {fl.label} ({floorRoomCount})
                    </button>
                  );
                })}
              </div>

              {canManageRooms && (
                <button
                  type="button"
                  onClick={() => onAddFloor(building.id)}
                  className="btn btn-sm px-3 py-1 fw-semibold text-dark d-inline-flex align-items-center gap-1"
                  style={{
                    border: '1px dashed #94a3b8',
                    backgroundColor: '#ffffff',
                    borderRadius: '8px',
                    fontSize: '0.78rem',
                  }}
                >
                  <Plus size={14} />
                  <span>Add Floor</span>
                </button>
              )}
            </div>

            {/* Responsive Room Tiles Grid */}
            <div className="row g-3">
              {canManageRooms && (
                <div className="col-12 col-sm-6 col-lg-4 col-xl-3">
                  <button
                    type="button"
                    onClick={() => onAddRoom(building.id, activeFloorId)}
                    className="w-100 h-100 d-flex flex-column align-items-center justify-content-center gap-2 p-4 text-dark rbm-hover-card"
                    style={{
                      minHeight: '190px',
                      border: '1.5px dashed #94a3b8',
                      borderRadius: '12px',
                      backgroundColor: '#fafbfc',
                    }}
                  >
                    <span
                      className="d-inline-flex align-items-center justify-content-center rounded-3"
                      style={{
                        width: '40px',
                        height: '40px',
                        backgroundColor: '#eff4ff',
                        color: '#1662e8',
                      }}
                    >
                      <DoorOpen size={20} />
                    </span>
                    <span className="fw-semibold" style={{ fontSize: '0.88rem' }}>
                      + Add Room
                    </span>
                    <span className="text-muted" style={{ fontSize: '0.74rem' }}>
                      to {building.name}
                    </span>
                  </button>
                </div>
              )}

              {floorRooms.length === 0 ? (
                <div className="col d-flex align-items-center justify-content-center py-4 text-muted small">
                  No rooms on this floor for the selected type.
                </div>
              ) : (
                floorRooms.map((room) => {
                  const roomBeds = bedsByRoom[room.id] || [];
                  const accent = getRoomAccent(roomBeds);
                  const hasOccupied = roomBeds.some((b) => b.status === BED_STATUS.OCCUPIED);

                  return (
                    <div key={room.id} className="col-12 col-sm-6 col-lg-4 col-xl-3">
                      <div
                        className="w-100 h-100 d-flex flex-column justify-content-between gap-2 p-3 bg-white rbm-hover-card"
                        style={{
                          minHeight: '190px',
                          border: '1px solid #e2e8f0',
                          borderRadius: '12px',
                          boxShadow: '0 2px 8px rgba(15, 23, 42, 0.04)',
                        }}
                      >
                        {/* Top: Room No + Status Pill + Rent */}
                        <div>
                          <div className="d-flex align-items-center justify-content-between gap-2 mb-1">
                            <div className="d-flex align-items-center gap-2 min-w-0">
                              <span
                                className="d-inline-flex align-items-center justify-content-center rounded-2 flex-shrink-0"
                                style={{
                                  width: '28px',
                                  height: '28px',
                                  backgroundColor: '#eff4ff',
                                  color: '#1662e8',
                                }}
                              >
                                <DoorOpen size={14} />
                              </span>
                              <span className="fw-bold text-dark fs-6 text-truncate">
                                Room {room.roomNumber}
                              </span>
                            </div>

                            <span
                              className="px-2 py-0 rounded-2 fw-bold ta-tabular flex-shrink-0"
                              style={{
                                backgroundColor: '#ecfdf3',
                                color: '#15803d',
                                fontSize: '0.76rem',
                                lineHeight: '22px',
                              }}
                            >
                              ₹{Number(room.monthlyRent).toLocaleString('en-IN')}/mo
                            </span>
                          </div>

                          <div className="d-flex align-items-center justify-content-between gap-2 mt-1">
                            <span className="small fw-semibold text-dark">{room.roomType}</span>
                            <span
                              className="px-2 py-0 rounded-pill fw-semibold text-nowrap"
                              style={{
                                fontSize: '0.68rem',
                                lineHeight: '20px',
                                backgroundColor: accent.bg,
                                color: accent.color,
                              }}
                            >
                              {accent.label}
                            </span>
                          </div>
                        </div>

                        {/* Facilities */}
                        <div className="d-flex flex-wrap gap-1">
                          {(room.facilities || []).length > 0 ? (
                            room.facilities.map((fac) => (
                              <span
                                key={fac}
                                className="px-2 py-0 rounded-2 bg-light border text-muted text-nowrap"
                                style={{ fontSize: '0.68rem', lineHeight: '19px' }}
                              >
                                {fac}
                              </span>
                            ))
                          ) : (
                            <span className="text-muted" style={{ fontSize: '0.7rem' }}>
                              Standard
                            </span>
                          )}
                        </div>

                        {/* Live Bed Status Chips */}
                        <div className="d-flex flex-wrap gap-1">
                          {roomBeds.map((bed) => {
                            const st = BED_CHIP_STYLES[bed.status] || BED_CHIP_STYLES[BED_STATUS.AVAILABLE];
                            return (
                              <span
                                key={bed.id}
                                title={`Bed ${bed.bedNumber} — ${bed.status}`}
                                className="px-2 py-0 fw-semibold d-inline-block"
                                style={{
                                  backgroundColor: st.bg,
                                  border: `1px solid ${st.border}`,
                                  color: st.color,
                                  fontSize: '0.72rem',
                                  lineHeight: '21px',
                                  borderRadius: '5px',
                                }}
                              >
                                B{bed.bedNumber}
                              </span>
                            );
                          })}
                        </div>

                        {/* Actions Footer */}
                        {canManageRooms && (
                          <div className="d-flex align-items-center justify-content-end gap-2 pt-2 border-top">
                            <button
                              type="button"
                              onClick={() => onSelectRoom(room)}
                              className="btn btn-sm btn-ta-outline flex-grow-1 py-1 d-inline-flex align-items-center justify-content-center gap-1"
                              style={{ fontSize: '0.76rem' }}
                            >
                              <Pencil size={13} />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteRoom(room)}
                              title={
                                hasOccupied
                                  ? 'Cannot delete room with occupied beds'
                                  : 'Delete room'
                              }
                              className={`btn btn-sm btn-ta-outline flex-grow-1 py-1 text-danger d-inline-flex align-items-center justify-content-center gap-1 ${
                                hasOccupied ? 'opacity-50' : ''
                              }`}
                              style={{ fontSize: '0.76rem' }}
                            >
                              <Trash2 size={13} />
                              <span>Delete</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}
