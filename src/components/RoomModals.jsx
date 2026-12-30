import React, { useState, useEffect } from 'react';
import { X, ArrowRightLeft, LogOut, Wrench, CheckCircle2, Bookmark } from 'lucide-react';
import { BED_STATUS, ROOM_TYPES, FACILITY_OPTIONS } from '../data/roomBedData';

function formatDisplayDate(isoDate) {
  if (!isoDate) return '';
  const parts = String(isoDate).split('-');
  if (parts.length === 3 && parts[0].length === 4) {
    return `${parts[2]}-${parts[1]}-${parts[0]}`;
  }
  return isoDate;
}

function ModalFrame({ isOpen, title, onClose, children, maxWidth = '560px' }) {
  if (!isOpen) return null;
  return (
    <div
      className="modal d-block"
      tabIndex="-1"
      role="dialog"
      aria-modal="true"
      style={{ backgroundColor: 'rgba(16, 24, 40, 0.45)', zIndex: 1080 }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-dialog modal-dialog-centered" style={{ maxWidth }}>
        <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '12px' }}>
          <div className="modal-header border-bottom px-4 py-3">
            <h5 className="modal-title h6 fw-semibold text-dark mb-0">{title}</h5>
            <button
              type="button"
              onClick={onClose}
              className="btn btn-sm btn-light p-1"
              aria-label="Close modal"
            >
              <X size={17} />
            </button>
          </div>
          <div className="modal-body p-4">{children}</div>
        </div>
      </div>
    </div>
  );
}

export function AllocateBedModal({
  isOpen,
  onClose,
  initialRoomId,
  initialBedId,
  initialStudentId,
  buildings,
  floors,
  rooms,
  beds,
  unassignedStudents,
  onConfirmAllocate,
}) {
  const [studentId, setStudentId] = useState('');
  const [roomId, setRoomId] = useState('');
  const [bedId, setBedId] = useState('');
  const [startDate, setStartDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (
      initialStudentId &&
      unassignedStudents.some((s) => s.id === initialStudentId)
    ) {
      setStudentId(initialStudentId);
    } else {
      setStudentId(unassignedStudents[0]?.id || '');
    }

    const availableBeds = beds.filter((b) => b.status === BED_STATUS.AVAILABLE);
    if (initialBedId && availableBeds.some((b) => b.id === initialBedId)) {
      const targetBed = availableBeds.find((b) => b.id === initialBedId);
      setRoomId(targetBed.roomId);
      setBedId(targetBed.id);
    } else if (initialRoomId) {
      const roomBed = availableBeds.find((b) => b.roomId === initialRoomId);
      setRoomId(initialRoomId);
      setBedId(roomBed?.id || '');
    } else {
      const firstBed = availableBeds[0];
      setRoomId(firstBed?.roomId || '');
      setBedId(firstBed?.id || '');
    }
    setStartDate(new Date().toISOString().slice(0, 10));
  }, [isOpen, initialRoomId, initialBedId, initialStudentId, beds, unassignedStudents]);

  const roomsWithAvailable = rooms.filter((r) =>
    beds.some((b) => b.roomId === r.id && b.status === BED_STATUS.AVAILABLE)
  );
  const availableBedsInRoom = beds.filter(
    (b) => b.roomId === roomId && b.status === BED_STATUS.AVAILABLE
  );
  const selectedRoom = rooms.find((r) => r.id === roomId);
  const buildingName = buildings.find((b) => b.id === selectedRoom?.buildingId)?.name || '';
  const floorName = floors.find((f) => f.id === selectedRoom?.floorId)?.label || '';

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!studentId) {
      setError('Please select an active student without an existing bed.');
      return;
    }
    if (!roomId || !bedId) {
      setError('Please select an available room and bed.');
      return;
    }
    if (!startDate) {
      setError('Please select an allocation start date.');
      return;
    }
    onConfirmAllocate({ studentId, roomId, bedId, startDate });
  };

  return (
    <ModalFrame isOpen={isOpen} title="Assign Bed to Student" onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate className="d-flex flex-column gap-3">
        {error && (
          <div className="alert alert-danger py-2 px-3 small mb-0" role="alert">
            {error}
          </div>
        )}

        <div>
          <label className="form-label small fw-semibold text-dark">Student</label>
          <select
            className="form-select form-select-sm"
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
            disabled={unassignedStudents.length === 0}
          >
            {unassignedStudents.length === 0 ? (
              <option value="">All sample students already have active beds</option>
            ) : (
              unassignedStudents.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.studentCode} • {s.course})
                </option>
              ))
            )}
          </select>
        </div>

        <div className="row g-3">
          <div className="col-12 col-sm-6">
            <label className="form-label small fw-semibold text-dark">Room</label>
            <select
              className="form-select form-select-sm"
              value={roomId}
              onChange={(e) => {
                const nextRoomId = e.target.value;
                setRoomId(nextRoomId);
                const firstAvail = beds.find(
                  (b) => b.roomId === nextRoomId && b.status === BED_STATUS.AVAILABLE
                );
                setBedId(firstAvail?.id || '');
              }}
              disabled={roomsWithAvailable.length === 0}
            >
              {roomsWithAvailable.length === 0 ? (
                <option value="">No rooms with available beds</option>
              ) : (
                roomsWithAvailable.map((r) => (
                  <option key={r.id} value={r.id}>
                    Room {r.roomNumber} ({r.roomType})
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="col-12 col-sm-6">
            <label className="form-label small fw-semibold text-dark">Available Bed</label>
            <select
              className="form-select form-select-sm"
              value={bedId}
              onChange={(e) => setBedId(e.target.value)}
              disabled={availableBedsInRoom.length === 0}
            >
              {availableBedsInRoom.length === 0 ? (
                <option value="">No available beds</option>
              ) : (
                availableBedsInRoom.map((b) => (
                  <option key={b.id} value={b.id}>
                    Bed {b.bedNumber} (Available)
                  </option>
                ))
              )}
            </select>
          </div>
        </div>

        <div className="row g-3">
          <div className="col-12 col-sm-6">
            <label className="form-label small fw-semibold text-dark">Allocation Start Date</label>
            <input
              type="date"
              className="form-control form-control-sm"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>
          <div className="col-12 col-sm-6">
            <label className="form-label small fw-semibold text-dark">Monthly Rent</label>
            <input
              type="text"
              className="form-control form-control-sm bg-light"
              value={
                selectedRoom
                  ? `₹${Number(selectedRoom.monthlyRent).toLocaleString('en-IN')} / month`
                  : '—'
              }
              readOnly
            />
          </div>
        </div>

        {selectedRoom && (
          <div className="p-2 px-3 rounded-2 bg-light border small text-muted">
            Location: <strong className="text-dark">{buildingName} &bull; {floorName}</strong> &bull;
            Facilities: {selectedRoom.facilities.join(', ') || 'Standard'}
          </div>
        )}

        <div className="d-flex justify-content-end gap-2 pt-2 border-top">
          <button type="button" onClick={onClose} className="btn btn-sm btn-ta-outline px-3">
            Cancel
          </button>
          <button
            type="submit"
            disabled={unassignedStudents.length === 0 || availableBedsInRoom.length === 0}
            className="btn btn-sm btn-ta-primary px-3"
          >
            Confirm Allocation
          </button>
        </div>
      </form>
    </ModalFrame>
  );
}

export function RoomOverviewDrawer({
  isOpen,
  onClose,
  room,
  buildingName,
  floorName,
  roomBeds,
  studentsMap,
  onSelectBed,
  onOpenAllocateForBed,
}) {
  if (!isOpen || !room) return null;

  const occCount = roomBeds.filter((b) => b.status === BED_STATUS.OCCUPIED).length;
  const availCount = roomBeds.filter((b) => b.status === BED_STATUS.AVAILABLE).length;

  const badgeByStatus = {
    [BED_STATUS.AVAILABLE]: { bg: '#dcfce7', color: '#15803d' },
    [BED_STATUS.OCCUPIED]: { bg: '#dbeafe', color: '#1d4ed8' },
    [BED_STATUS.RESERVED]: { bg: '#fef3c7', color: '#b45309' },
    [BED_STATUS.MAINTENANCE]: { bg: '#fee2e2', color: '#b91c1c' },
  };

  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-end"
      role="dialog"
      aria-modal="true"
      aria-label="Room Overview Side Panel"
      style={{ backgroundColor: 'rgba(16, 24, 40, 0.45)', zIndex: 1080 }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside
        className="bg-white h-100 shadow-lg d-flex flex-column ta-scrollbar"
        style={{
          width: '100%',
          maxWidth: '430px',
          overflowY: 'auto',
          borderLeft: '1px solid var(--ta-border)',
        }}
      >
        <div className="d-flex align-items-center justify-content-between px-4 py-3 border-bottom">
          <div className="d-flex align-items-center gap-2">
            <span className="fw-bold text-dark">Room {room.roomNumber}</span>
            <span
              className="px-2 py-0 rounded-pill fw-semibold"
              style={{
                fontSize: '0.72rem',
                lineHeight: '22px',
                backgroundColor: availCount > 0 ? '#dcfce7' : '#dbeafe',
                color: availCount > 0 ? '#15803d' : '#1d4ed8',
              }}
            >
              {availCount > 0 ? `${availCount} Available` : 'Full'}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-sm btn-light p-1"
            aria-label="Close room overview"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-4 d-flex flex-column gap-4">
          <div className="border-bottom pb-3">
            <div className="small text-muted mb-1">
              {buildingName} &bull; {floorName} &bull; {room.roomType}
            </div>
            <div className="d-flex align-items-center justify-content-between small">
              <span className="text-muted">
                Occupancy: <strong className="text-dark">{occCount}/{roomBeds.length} beds</strong>
              </span>
              <span className="fw-semibold text-dark ta-tabular">
                ₹{Number(room.monthlyRent).toLocaleString('en-IN')}/mo
              </span>
            </div>
            {(room.facilities || []).length > 0 && (
              <div className="d-flex flex-wrap gap-1 mt-2">
                {room.facilities.map((fac) => (
                  <span
                    key={fac}
                    className="px-2 py-0 rounded-2 bg-light border text-muted"
                    style={{ fontSize: '0.7rem', lineHeight: '20px' }}
                  >
                    {fac}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div>
            <div className="small fw-bold text-dark mb-2">All Beds in Room {room.roomNumber}</div>
            <div className="d-flex flex-column gap-2">
              {roomBeds.map((bed) => {
                const student = bed.studentId ? studentsMap[bed.studentId] : null;
                const st = badgeByStatus[bed.status] || { bg: '#f1f5f9', color: '#475467' };
                return (
                  <div
                    key={bed.id}
                    className="p-3 rounded-3 border bg-light d-flex align-items-center justify-content-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="d-flex align-items-center gap-2 mb-1">
                        <span className="fw-bold text-dark small">Bed {bed.bedNumber}</span>
                        <span
                          className="px-2 py-0 rounded-pill fw-semibold"
                          style={{
                            fontSize: '0.68rem',
                            lineHeight: '19px',
                            backgroundColor: st.bg,
                            color: st.color,
                          }}
                        >
                          {bed.status}
                        </span>
                      </div>
                      {student ? (
                        <div className="small text-dark fw-medium text-truncate">
                          {student.name}{' '}
                          <span className="text-muted fw-normal">({student.studentCode})</span>
                        </div>
                      ) : (
                        <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                          {bed.status === BED_STATUS.AVAILABLE
                            ? 'Ready for allocation'
                            : `Currently ${bed.status.toLowerCase()}`}
                        </div>
                      )}
                    </div>

                    {bed.status === BED_STATUS.AVAILABLE ? (
                      <button
                        type="button"
                        onClick={() => onOpenAllocateForBed(room.id, bed.id)}
                        className="btn btn-sm btn-success rounded-pill px-3 fw-semibold flex-shrink-0"
                        style={{ backgroundColor: '#16a34a', borderColor: '#15803d', fontSize: '0.75rem' }}
                      >
                        Allocate
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onSelectBed(bed, room)}
                        className="btn btn-sm btn-ta-outline rounded-pill px-3 fw-semibold flex-shrink-0"
                        style={{ fontSize: '0.75rem' }}
                      >
                        Manage
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}

export function BedDetailModal({
  isOpen,
  onClose,
  bed,
  room,
  buildingName,
  floorName,
  student,
  availableBeds,
  roomsMap,
  onOpenAllocateForBed,
  onTransferBed,
  onCheckoutBed,
  onChangeBedStatus,
}) {
  const [transferTargetBedId, setTransferTargetBedId] = useState('');
  const [releaseAsMaintenance, setReleaseAsMaintenance] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setTransferTargetBedId(availableBeds[0]?.id || '');
    setReleaseAsMaintenance(false);
  }, [isOpen, availableBeds]);

  if (!isOpen || !bed || !room) return null;

  const statusBadgeStyle = {
    [BED_STATUS.AVAILABLE]: { bg: '#dcfce7', color: '#15803d' },
    [BED_STATUS.OCCUPIED]: { bg: '#dbeafe', color: '#1d4ed8' },
    [BED_STATUS.RESERVED]: { bg: '#fef3c7', color: '#b45309' },
    [BED_STATUS.MAINTENANCE]: { bg: '#fee2e2', color: '#b91c1c' },
  }[bed.status] || { bg: '#f1f5f9', color: '#475467' };

  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-end"
      role="dialog"
      aria-modal="true"
      aria-label="Bed Details Side Panel"
      style={{ backgroundColor: 'rgba(16, 24, 40, 0.45)', zIndex: 1080 }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside
        className="bg-white h-100 shadow-lg d-flex flex-column ta-scrollbar"
        style={{
          width: '100%',
          maxWidth: '420px',
          overflowY: 'auto',
          borderLeft: '1px solid var(--ta-border)',
        }}
      >
        {/* Top Header */}
        <div className="d-flex align-items-center justify-content-between px-4 py-3 border-bottom">
          <div className="d-flex align-items-center gap-2">
            <span className="fw-bold text-dark">Bed Details</span>
            <span
              className="px-2 py-0 rounded-pill fw-semibold"
              style={{
                fontSize: '0.72rem',
                lineHeight: '22px',
                backgroundColor: statusBadgeStyle.bg,
                color: statusBadgeStyle.color,
              }}
            >
              {bed.status}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-sm btn-light p-1"
            aria-label="Close side panel"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 d-flex flex-column gap-4 flex-grow-1">
          <div>
            <h3 className="h4 fw-bold text-dark mb-0">
              Room {room.roomNumber} &bull; Bed {bed.bedNumber}
            </h3>
          </div>

          {/* Clean Key-Value Spec Rows */}
          <div className="border-top border-bottom">
            <div className="d-flex align-items-center justify-content-between py-2 border-bottom small">
              <span className="text-muted">Block</span>
              <span className="fw-semibold text-dark">{buildingName}</span>
            </div>
            <div className="d-flex align-items-center justify-content-between py-2 border-bottom small">
              <span className="text-muted">Floor</span>
              <span className="fw-semibold text-dark">{floorName}</span>
            </div>
            <div className="d-flex align-items-center justify-content-between py-2 border-bottom small">
              <span className="text-muted">Sharing</span>
              <span className="fw-semibold text-dark">{room.roomType}</span>
            </div>
            <div className="d-flex align-items-center justify-content-between py-2 small">
              <span className="text-muted">Monthly Rent</span>
              <span className="fw-semibold text-dark ta-tabular">
                ₹{Number(room.monthlyRent).toLocaleString('en-IN')}/mo
              </span>
            </div>
          </div>

          {bed.status === BED_STATUS.OCCUPIED && student ? (
            <>
              <div className="p-3 rounded-3 border bg-light">
                <div className="text-muted mb-1 fw-semibold" style={{ fontSize: '0.72rem' }}>
                  CURRENT OCCUPANT
                </div>
                <div className="fw-bold text-dark">{student.name}</div>
                <div className="small text-muted">
                  {student.studentCode} &bull; {student.course}
                </div>
                <div className="small text-muted mt-1">
                  Phone: {student.phone} &bull; Since {formatDisplayDate(bed.startDate)}
                </div>
              </div>

              {/* Transfer Bed */}
              <div className="p-3 rounded-3 border">
                <div className="small fw-semibold text-dark mb-2 d-flex align-items-center gap-1">
                  <ArrowRightLeft size={14} /> Transfer Student to Another Bed
                </div>
                <div className="d-flex gap-2">
                  <select
                    className="form-select form-select-sm"
                    value={transferTargetBedId}
                    onChange={(e) => setTransferTargetBedId(e.target.value)}
                    disabled={availableBeds.length === 0}
                  >
                    {availableBeds.length === 0 ? (
                      <option value="">No available beds for transfer</option>
                    ) : (
                      availableBeds.map((ab) => {
                        const targetRoom = roomsMap[ab.roomId];
                        return (
                          <option key={ab.id} value={ab.id}>
                            Room {targetRoom?.roomNumber} • Bed {ab.bedNumber}
                          </option>
                        );
                      })
                    )}
                  </select>
                  <button
                    type="button"
                    disabled={!transferTargetBedId}
                    onClick={() => onTransferBed(bed.id, transferTargetBedId)}
                    className="btn btn-sm btn-ta-primary flex-shrink-0"
                  >
                    Transfer
                  </button>
                </div>
              </div>

              {/* Checkout / Release */}
              <div className="p-3 rounded-3 border bg-light">
                <div className="form-check mb-2">
                  <input
                    id="releaseMaintCheck"
                    type="checkbox"
                    className="form-check-input"
                    checked={releaseAsMaintenance}
                    onChange={(e) => setReleaseAsMaintenance(e.target.checked)}
                  />
                  <label htmlFor="releaseMaintCheck" className="form-check-label small text-muted">
                    Mark bed as <strong>Under Maintenance</strong> after checkout for cleaning/repairs
                  </label>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onCheckoutBed(
                      bed.id,
                      releaseAsMaintenance ? BED_STATUS.MAINTENANCE : BED_STATUS.AVAILABLE
                    )
                  }
                  className="btn btn-sm btn-outline-danger w-100 rounded-pill py-2 d-inline-flex align-items-center justify-content-center gap-1 fw-semibold"
                >
                  <LogOut size={14} /> Check Out &amp; Release Bed
                </button>
              </div>
            </>
          ) : (
            <div className="d-flex flex-column gap-2">
              <div className="small fw-bold text-dark mb-1">Available actions</div>

              {bed.status === BED_STATUS.AVAILABLE && (
                <button
                  type="button"
                  onClick={() => onOpenAllocateForBed(room.id, bed.id)}
                  className="btn btn-success w-100 rounded-pill py-2 fw-semibold"
                  style={{ backgroundColor: '#16a34a', borderColor: '#15803d' }}
                >
                  Allocate Student
                </button>
              )}

              {bed.status !== BED_STATUS.AVAILABLE && (
                <button
                  type="button"
                  onClick={() => onChangeBedStatus(bed.id, BED_STATUS.AVAILABLE)}
                  className="btn btn-outline-success w-100 rounded-pill py-2 fw-semibold d-inline-flex align-items-center justify-content-center gap-1"
                >
                  <CheckCircle2 size={15} /> Mark Available
                </button>
              )}
              {bed.status !== BED_STATUS.RESERVED && (
                <button
                  type="button"
                  onClick={() => onChangeBedStatus(bed.id, BED_STATUS.RESERVED)}
                  className="btn btn-outline-secondary w-100 rounded-pill py-2 fw-semibold d-inline-flex align-items-center justify-content-center gap-1"
                >
                  <Bookmark size={15} /> Mark Reserved
                </button>
              )}
              {bed.status !== BED_STATUS.MAINTENANCE && (
                <button
                  type="button"
                  onClick={() => onChangeBedStatus(bed.id, BED_STATUS.MAINTENANCE)}
                  className="btn btn-outline-secondary w-100 rounded-pill py-2 fw-semibold d-inline-flex align-items-center justify-content-center gap-1"
                >
                  <Wrench size={15} /> Mark for Maintenance
                </button>
              )}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}

export function RoomFormModal({
  isOpen,
  onClose,
  editingRoom,
  defaultBuildingId,
  defaultFloorId,
  buildings,
  floors,
  existingRooms,
  onSaveRoom,
  onDeleteRoom,
}) {
  const [buildingId, setBuildingId] = useState('');
  const [floorId, setFloorId] = useState('');
  const [roomNumber, setRoomNumber] = useState('');
  const [roomType, setRoomType] = useState(ROOM_TYPES[3].label);
  const [capacity, setCapacity] = useState(4);
  const [monthlyRent, setMonthlyRent] = useState(6500);
  const [facilities, setFacilities] = useState(['AC', 'Wi-Fi']);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (editingRoom) {
      setBuildingId(editingRoom.buildingId);
      setFloorId(editingRoom.floorId);
      setRoomNumber(editingRoom.roomNumber);
      setRoomType(editingRoom.roomType);
      setCapacity(editingRoom.capacity);
      setMonthlyRent(editingRoom.monthlyRent);
      setFacilities(editingRoom.facilities || []);
    } else {
      const defBuilding = defaultBuildingId || buildings[0]?.id || '';
      const defFloor =
        defaultFloorId || floors.find((f) => f.buildingId === defBuilding)?.id || '';
      setBuildingId(defBuilding);
      setFloorId(defFloor);
      setRoomNumber('');
      setRoomType(ROOM_TYPES[3].label);
      setCapacity(ROOM_TYPES[3].defaultCapacity);
      setMonthlyRent(ROOM_TYPES[3].defaultRent);
      setFacilities(['Wi-Fi', 'Study Desk & Chair', 'Wardrobe / Locker']);
    }
  }, [isOpen, editingRoom, defaultBuildingId, defaultFloorId, buildings, floors]);

  const availableFloors = floors.filter((f) => f.buildingId === buildingId);
  const selectedTypePreset = ROOM_TYPES.find((t) => t.label === roomType);
  const maxCapacity = selectedTypePreset?.defaultCapacity || 6;

  const toggleFacility = (fac) => {
    setFacilities((prev) =>
      prev.includes(fac) ? prev.filter((item) => item !== fac) : [...prev, fac]
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!buildingId || !floorId) {
      setError('Please select a valid Block and Floor.');
      return;
    }
    const trimmedNo = roomNumber.trim();
    if (!trimmedNo) {
      setError('Room number is required.');
      return;
    }
    const duplicate = existingRooms.some(
      (r) =>
        r.buildingId === buildingId &&
        r.roomNumber.toLowerCase() === trimmedNo.toLowerCase() &&
        r.id !== editingRoom?.id
    );
    if (duplicate) {
      setError(`Room "${trimmedNo}" already exists in this block.`);
      return;
    }
    const capNum = Number(capacity);
    if (!Number.isInteger(capNum) || capNum < 1 || capNum > maxCapacity) {
      setError(`Bed capacity for ${roomType} must be between 1 and ${maxCapacity}.`);
      return;
    }
    if (Number(monthlyRent) <= 0) {
      setError('Monthly rent must be greater than 0.');
      return;
    }

    onSaveRoom({
      id: editingRoom?.id || null,
      buildingId,
      floorId,
      roomNumber: trimmedNo,
      roomType,
      capacity: Number(capacity),
      monthlyRent: Number(monthlyRent),
      facilities,
    });
  };

  return (
    <ModalFrame
      isOpen={isOpen}
      title={editingRoom ? `Edit Room ${editingRoom.roomNumber}` : 'Add New Room'}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} noValidate className="d-flex flex-column gap-3">
        {error && (
          <div className="alert alert-danger py-2 px-3 small mb-0" role="alert">
            {error}
          </div>
        )}

        <div className="row g-3">
          <div className="col-6">
            <label className="form-label small fw-semibold text-dark">Block / Building</label>
            <select
              className="form-select form-select-sm"
              value={buildingId}
              onChange={(e) => {
                const nextB = e.target.value;
                setBuildingId(nextB);
                const firstF = floors.find((f) => f.buildingId === nextB);
                setFloorId(firstF?.id || '');
              }}
            >
              {buildings.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>
          <div className="col-6">
            <label className="form-label small fw-semibold text-dark">Floor</label>
            <select
              className="form-select form-select-sm"
              value={floorId}
              onChange={(e) => setFloorId(e.target.value)}
            >
              {availableFloors.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="row g-3">
          <div className="col-6">
            <label className="form-label small fw-semibold text-dark">Room Number</label>
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="e.g. 105"
              value={roomNumber}
              onChange={(e) => setRoomNumber(e.target.value)}
            />
          </div>
          <div className="col-6">
            <label className="form-label small fw-semibold text-dark">Room Type</label>
            <select
              className="form-select form-select-sm"
              value={roomType}
              onChange={(e) => {
                const label = e.target.value;
                setRoomType(label);
                const preset = ROOM_TYPES.find((t) => t.label === label);
                if (preset) {
                  if (!editingRoom) {
                    setCapacity(preset.defaultCapacity);
                    setMonthlyRent(preset.defaultRent);
                  } else if (Number(capacity) > preset.defaultCapacity) {
                    setCapacity(preset.defaultCapacity);
                  }
                }
              }}
            >
              {ROOM_TYPES.map((t) => (
                <option key={t.id} value={t.label}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="row g-3">
          <div className="col-6">
            <label className="form-label small fw-semibold text-dark">
              Bed Capacity (1–{maxCapacity})
            </label>
            <input
              type="number"
              min={1}
              max={maxCapacity}
              className="form-control form-control-sm"
              value={capacity}
              onChange={(e) => setCapacity(e.target.value)}
            />
          </div>
          <div className="col-6">
            <label className="form-label small fw-semibold text-dark">Monthly Rent (₹)</label>
            <input
              type="number"
              min={1}
              step={1}
              className="form-control form-control-sm"
              value={monthlyRent}
              onChange={(e) => setMonthlyRent(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label className="form-label small fw-semibold text-dark">Facilities</label>
          <div className="d-flex flex-wrap gap-2">
            {FACILITY_OPTIONS.map((fac) => (
              <label
                key={fac}
                className="form-check form-check-inline small px-2 py-1 rounded border bg-light m-0 d-inline-flex align-items-center gap-1"
              >
                <input
                  type="checkbox"
                  className="form-check-input m-0"
                  checked={facilities.includes(fac)}
                  onChange={() => toggleFacility(fac)}
                />
                <span>{fac}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 pt-2 border-top">
          {editingRoom && onDeleteRoom ? (
            <button
              type="button"
              onClick={() => onDeleteRoom(editingRoom)}
              className="btn btn-sm btn-outline-danger px-3"
            >
              Delete Room
            </button>
          ) : (
            <span />
          )}
          <div className="d-flex gap-2">
            <button type="button" onClick={onClose} className="btn btn-sm btn-ta-outline px-3">
              Cancel
            </button>
            <button type="submit" className="btn btn-sm btn-ta-primary px-3">
              {editingRoom ? 'Save Changes' : 'Create Room & Beds'}
            </button>
          </div>
        </div>
      </form>
    </ModalFrame>
  );
}
