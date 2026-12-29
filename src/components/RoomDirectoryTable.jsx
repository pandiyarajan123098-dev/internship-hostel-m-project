import React, { useState, useEffect } from 'react';
import { Pencil, Trash2, BedDouble, DoorOpen, ChevronLeft, ChevronRight } from 'lucide-react';
import { BED_STATUS } from '../data/roomBedData';

const CHIP_STYLES = {
  [BED_STATUS.AVAILABLE]: { bg: '#16a34a', border: '#15803d', color: '#ffffff' },
  [BED_STATUS.OCCUPIED]: { bg: '#1662e8', border: '#1152c7', color: '#ffffff' },
  [BED_STATUS.RESERVED]: { bg: '#f59e0b', border: '#d97706', color: '#ffffff' },
  [BED_STATUS.MAINTENANCE]: { bg: '#ef4444', border: '#dc2626', color: '#ffffff' },
};

export default function RoomDirectoryTable({
  rooms,
  bedsByRoom,
  buildingsMap,
  floorsMap,
  canAllocateBeds,
  canManageRooms,
  onSelectBed,
  onAllocateRoom,
  onEditRoom,
  onDeleteRoom,
}) {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const totalPages = Math.max(1, Math.ceil(rooms.length / pageSize));

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(1);
    }
  }, [currentPage, totalPages]);

  const startIndex = (currentPage - 1) * pageSize;
  const paginatedRooms = rooms.slice(startIndex, startIndex + pageSize);
  const showingFrom = rooms.length === 0 ? 0 : startIndex + 1;
  const showingTo = Math.min(startIndex + pageSize, rooms.length);

  return (
    <section className="ta-card" aria-label="Room & Bed Directory">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
        <div>
          <h2 className="h6 fw-semibold mb-0 text-dark">
            {canAllocateBeds ? 'Room & Bed Directory' : 'Room Directory'}
          </h2>
          <p className="text-muted small mb-0">
            {canAllocateBeds
              ? `Showing ${showingFrom}–${showingTo} of ${rooms.length} ${rooms.length === 1 ? 'room' : 'rooms'} with live bed status`
              : `Showing ${showingFrom}–${showingTo} of ${rooms.length} configured ${rooms.length === 1 ? 'room' : 'rooms'}`}
          </p>
        </div>

        <div className="d-flex align-items-center gap-2">
          <label htmlFor="roomPageSize" className="text-muted small mb-0">
            Rows:
          </label>
          <select
            id="roomPageSize"
            className="form-select form-select-sm"
            style={{ width: 'auto' }}
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setCurrentPage(1);
            }}
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={25}>25</option>
          </select>
        </div>
      </div>

      {/* Mobile Stacked Card View (no horizontal scroll) */}
      <div className="d-md-none d-flex flex-column gap-3">
        {paginatedRooms.length === 0 ? (
          <div className="text-center text-muted py-4 small">
            No rooms found matching your filters.
          </div>
        ) : (
          paginatedRooms.map((room) => {
            const roomBeds = bedsByRoom[room.id] || [];
            const hasAvailable = roomBeds.some((b) => b.status === BED_STATUS.AVAILABLE);
            const hasOccupied = roomBeds.some((b) => b.status === BED_STATUS.OCCUPIED);
            const buildingName = buildingsMap[room.buildingId]?.name || 'Block';
            const floorName = floorsMap[room.floorId]?.label || 'Floor';

            return (
              <div
                key={`mob-${room.id}`}
                className="p-3 rounded-3 border bg-white d-flex flex-column gap-2"
              >
                <div className="d-flex align-items-center justify-content-between gap-2">
                  <div className="d-inline-flex align-items-center gap-2 min-w-0">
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
                    <div className="min-w-0">
                      <div className="fw-semibold text-dark small">Room {room.roomNumber}</div>
                      <div className="text-muted" style={{ fontSize: '0.74rem' }}>
                        {buildingName} &bull; {floorName}
                      </div>
                    </div>
                  </div>

                  {!canAllocateBeds && (
                    <span
                      className="px-2 py-1 rounded-2 fw-bold ta-tabular flex-shrink-0"
                      style={{ backgroundColor: '#ecfdf3', color: '#15803d', fontSize: '0.78rem' }}
                    >
                      ₹{Number(room.monthlyRent).toLocaleString('en-IN')}
                    </span>
                  )}
                </div>

                {!canAllocateBeds && (
                  <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
                    <span className="small fw-medium text-dark">{room.roomType}</span>
                    <span className="text-muted small">
                      {room.capacity} {room.capacity === 1 ? 'Bed' : 'Beds'}
                    </span>
                  </div>
                )}

                {!canAllocateBeds && room.facilities.length > 0 && (
                  <div className="d-flex flex-wrap gap-1">
                    {room.facilities.map((fac) => (
                      <span
                        key={fac}
                        className="px-2 py-0 rounded-2 bg-light border text-muted"
                        style={{ fontSize: '0.68rem', lineHeight: '19px' }}
                      >
                        {fac}
                      </span>
                    ))}
                  </div>
                )}

                <div className="d-flex flex-wrap gap-1 pt-1">
                  {roomBeds.map((bed) => {
                    const st = CHIP_STYLES[bed.status] || CHIP_STYLES[BED_STATUS.AVAILABLE];
                    return (
                      <button
                        key={bed.id}
                        type="button"
                        onClick={canAllocateBeds ? () => onSelectBed(bed, room) : undefined}
                        title={`Bed ${bed.bedNumber} — ${bed.status}`}
                        className="btn btn-sm px-2 py-0 fw-semibold"
                        style={{
                          backgroundColor: st.bg,
                          border: `1px solid ${st.border}`,
                          color: st.color,
                          fontSize: '0.74rem',
                          lineHeight: '22px',
                          borderRadius: '5px',
                          cursor: canAllocateBeds ? 'pointer' : 'default',
                        }}
                      >
                        B{bed.bedNumber}
                      </button>
                    );
                  })}
                </div>

                <div className="d-flex align-items-center justify-content-end gap-2 pt-2 border-top">
                  {canAllocateBeds && (
                    <button
                      type="button"
                      disabled={!hasAvailable}
                      onClick={() => onAllocateRoom(room)}
                      className="btn btn-sm btn-ta-primary w-100 py-1 d-inline-flex align-items-center justify-content-center gap-1"
                      style={{ fontSize: '0.78rem' }}
                    >
                      <BedDouble size={13} />
                      <span>Allocate</span>
                    </button>
                  )}
                  {canManageRooms && (
                    <>
                      <button
                        type="button"
                        onClick={() => onEditRoom(room)}
                        className="btn btn-sm btn-ta-outline flex-grow-1 py-1 d-inline-flex align-items-center justify-content-center gap-1"
                      >
                        <Pencil size={13} />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        disabled={hasOccupied}
                        onClick={() => onDeleteRoom(room)}
                        className="btn btn-sm btn-ta-outline flex-grow-1 py-1 text-danger d-inline-flex align-items-center justify-content-center gap-1"
                      >
                        <Trash2 size={13} />
                        <span>Delete</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Desktop Table View */}
      <div className="d-none d-md-block">
        <table className="table align-middle mb-0" style={{ fontSize: '0.85rem' }}>
          <thead className="table-light">
            <tr className="text-muted text-nowrap" style={{ fontSize: '0.76rem' }}>
              <th className="fw-semibold border-bottom py-2">Room No.</th>
              <th className="fw-semibold border-bottom py-2">Block &amp; Floor</th>
              {!canAllocateBeds && (
                <>
                  <th className="fw-semibold border-bottom py-2">Type &amp; Facilities</th>
                  <th className="fw-semibold border-bottom py-2">Rent / Mo</th>
                </>
              )}
              <th className="fw-semibold border-bottom py-2">Beds</th>
              <th className="fw-semibold border-bottom py-2 text-end">Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginatedRooms.length === 0 ? (
              <tr>
                <td colSpan={canAllocateBeds ? 4 : 6} className="text-center text-muted py-4">
                  No rooms found matching your filters.
                </td>
              </tr>
            ) : (
              paginatedRooms.map((room) => {
                const roomBeds = bedsByRoom[room.id] || [];
                const hasAvailable = roomBeds.some((b) => b.status === BED_STATUS.AVAILABLE);
                const hasOccupied = roomBeds.some((b) => b.status === BED_STATUS.OCCUPIED);
                const buildingName = buildingsMap[room.buildingId]?.name || 'Block';
                const floorName = floorsMap[room.floorId]?.label || 'Floor';

                return (
                  <tr key={room.id} className="rbm-table-row">
                    <td className="text-nowrap">
                      <div className="d-inline-flex align-items-center gap-2">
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
                        <span className="fw-semibold text-dark">Room {room.roomNumber}</span>
                      </div>
                    </td>
                    <td className="text-muted text-nowrap">
                      {buildingName} &bull; {floorName}
                    </td>
                    {!canAllocateBeds && (
                      <>
                        <td>
                          <div className="fw-semibold text-dark mb-1 text-nowrap">{room.roomType}</div>
                          <div className="d-flex flex-wrap gap-1">
                            {room.facilities.length > 0 ? (
                              room.facilities.map((fac) => (
                                <span
                                  key={fac}
                                  className="px-2 py-0 rounded-2 bg-light border text-muted text-nowrap"
                                  style={{ fontSize: '0.7rem', lineHeight: '20px' }}
                                >
                                  {fac}
                                </span>
                              ))
                            ) : (
                              <span className="text-muted" style={{ fontSize: '0.72rem' }}>
                                Standard
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="text-nowrap">
                          <span
                            className="px-2 py-1 rounded-2 fw-bold ta-tabular d-inline-block"
                            style={{ backgroundColor: '#ecfdf3', color: '#15803d', fontSize: '0.8rem' }}
                          >
                            ₹{Number(room.monthlyRent).toLocaleString('en-IN')}
                          </span>
                        </td>
                      </>
                    )}
                    <td>
                      <div className="d-flex flex-wrap gap-1" style={{ minWidth: '110px' }}>
                        {roomBeds.map((bed) => {
                          const st = CHIP_STYLES[bed.status] || CHIP_STYLES[BED_STATUS.AVAILABLE];
                          return (
                            <button
                              key={bed.id}
                              type="button"
                              onClick={canAllocateBeds ? () => onSelectBed(bed, room) : undefined}
                              title={`Bed ${bed.bedNumber} — ${bed.status}`}
                              className="btn btn-sm px-2 py-0 fw-semibold"
                              style={{
                                backgroundColor: st.bg,
                                border: `1px solid ${st.border}`,
                                color: st.color,
                                fontSize: '0.74rem',
                                lineHeight: '22px',
                                borderRadius: '5px',
                                cursor: canAllocateBeds ? 'pointer' : 'default',
                              }}
                            >
                              B{bed.bedNumber}
                            </button>
                          );
                        })}
                      </div>
                    </td>
                    <td className="text-end">
                      <div className="d-inline-flex align-items-center gap-1">
                        {canAllocateBeds && (
                          <button
                            type="button"
                            disabled={!hasAvailable}
                            onClick={() => onAllocateRoom(room)}
                            className="btn btn-sm btn-ta-primary px-2 py-1 d-inline-flex align-items-center gap-1"
                            style={{ fontSize: '0.76rem' }}
                          >
                            <BedDouble size={13} />
                            <span>Allocate</span>
                          </button>
                        )}
                        {canManageRooms && (
                          <>
                            <button
                              type="button"
                              onClick={() => onEditRoom(room)}
                              className="btn btn-sm btn-ta-outline p-1"
                              title="Edit room"
                              aria-label={`Edit Room ${room.roomNumber}`}
                            >
                              <Pencil size={14} />
                            </button>
                            <button
                              type="button"
                              disabled={hasOccupied}
                              onClick={() => onDeleteRoom(room)}
                              className="btn btn-sm btn-ta-outline p-1 text-danger"
                              title={
                                hasOccupied
                                  ? 'Cannot delete room with occupied beds'
                                  : 'Delete room'
                              }
                              aria-label={`Delete Room ${room.roomNumber}`}
                            >
                              <Trash2 size={14} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {rooms.length > 0 && (
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 pt-3 mt-3 border-top">
          <span className="text-muted small">
            Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong>
          </span>

          <div className="d-inline-flex align-items-center gap-1">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="btn btn-sm btn-ta-outline d-inline-flex align-items-center gap-1 px-2"
            >
              <ChevronLeft size={14} />
              <span>Prev</span>
            </button>

            {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => (
              <button
                key={pageNum}
                type="button"
                onClick={() => setCurrentPage(pageNum)}
                className={`btn btn-sm px-2 ${
                  pageNum === currentPage ? 'btn-ta-primary' : 'btn-ta-outline'
                }`}
                style={{ minWidth: '30px' }}
              >
                {pageNum}
              </button>
            ))}

            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="btn btn-sm btn-ta-outline d-inline-flex align-items-center gap-1 px-2"
            >
              <span>Next</span>
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
