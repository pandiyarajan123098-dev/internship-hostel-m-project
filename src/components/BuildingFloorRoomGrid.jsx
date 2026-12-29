import React, { useState } from 'react';
import { Plus, DoorOpen, Layers, Building2 } from 'lucide-react';
import { BED_STATUS } from '../data/roomBedData';

function getShortTypeLabel(roomType) {
  if (!roomType) return 'ROOM';
  if (/single/i.test(roomType)) return 'SINGLE';
  if (/2-sharing/i.test(roomType)) return '2-BED';
  if (/3-sharing/i.test(roomType)) return '3-BED';
  if (/4-sharing/i.test(roomType)) return '4-BED';
  if (/6-sharing|dorm/i.test(roomType)) return 'DORM';
  return roomType.slice(0, 6).toUpperCase();
}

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
                  className="d-inline-flex align-items-center justify-content-center rounded-2"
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

              {/* Room Type Segmented Tabs */}
              <div
                className="d-inline-flex flex-wrap rounded-2 overflow-hidden border"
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
                      className="btn btn-sm border-0 rounded-0 px-3 py-1 fw-semibold"
                      style={{
                        backgroundColor: isActive ? '#1662e8' : '#ffffff',
                        color: isActive ? '#ffffff' : '#475467',
                        fontSize: '0.76rem',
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
                      {fl.label}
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

            {/* Square Room Tiles Grid */}
            <div className="row g-3">
              {canManageRooms && (
                <div className="col-6 col-sm-4 col-md-3 col-lg-2">
                  <button
                    type="button"
                    onClick={() => onAddRoom(building.id, activeFloorId)}
                    className="w-100 h-100 d-flex flex-column align-items-center justify-content-center gap-2 p-3 text-dark rbm-hover-card"
                    style={{
                      minHeight: '112px',
                      border: '1.5px dashed #94a3b8',
                      borderRadius: '10px',
                      backgroundColor: '#fafbfc',
                    }}
                  >
                    <DoorOpen size={20} className="text-primary" />
                    <span className="fw-semibold" style={{ fontSize: '0.8rem' }}>
                      + Add Room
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
                  return (
                    <div key={room.id} className="col-6 col-sm-4 col-md-3 col-lg-2">
                      <button
                        type="button"
                        onClick={() => onSelectRoom(room)}
                        className="w-100 h-100 d-flex flex-column align-items-center justify-content-between p-3 bg-white rbm-hover-card text-center"
                        style={{
                          minHeight: '112px',
                          border: '1px solid #e2e8f0',
                          borderRadius: '10px',
                          boxShadow: '0 2px 6px rgba(15, 23, 42, 0.04)',
                        }}
                      >
                        <div className="w-100 d-flex align-items-center justify-content-between gap-1">
                          <span className="text-muted" style={{ fontSize: '0.68rem', fontWeight: 600 }}>
                            Room no
                          </span>
                          <span
                            className="px-2 py-0 rounded-pill fw-semibold text-nowrap"
                            style={{
                              fontSize: '0.64rem',
                              lineHeight: '18px',
                              backgroundColor: accent.bg,
                              color: accent.color,
                            }}
                          >
                            {accent.label}
                          </span>
                        </div>

                        <div
                          className="fw-bold text-dark ta-tabular my-1"
                          style={{ fontSize: '1.35rem', letterSpacing: '-0.02em', lineHeight: 1.1 }}
                        >
                          {room.roomNumber}
                        </div>

                        <div className="d-flex align-items-center justify-content-center gap-1 flex-wrap">
                          <span
                            className="text-muted fw-semibold"
                            style={{ fontSize: '0.68rem', letterSpacing: '0.03em' }}
                          >
                            {getShortTypeLabel(room.roomType)}
                          </span>
                          <span className="text-muted" style={{ fontSize: '0.68rem' }}>
                            &bull; ₹{Number(room.monthlyRent).toLocaleString('en-IN')}
                          </span>
                        </div>
                      </button>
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
