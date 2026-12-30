import React, { useState, useEffect, useMemo } from 'react';
import { Search, RotateCcw } from 'lucide-react';
import RoomSummaryCard from '../components/RoomSummaryCard';
import RoomQuickActions from '../components/RoomQuickActions';
import BedAvailabilityGrid from '../components/BedAvailabilityGrid';
import BuildingFloorRoomGrid from '../components/BuildingFloorRoomGrid';
import OccupancyChart from '../components/OccupancyChart';
import AllocationHistoryCard from '../components/AllocationHistoryCard';
import AdminRevenueCard from '../components/AdminRevenueCard';
import StudentRoomView from '../components/StudentRoomView';
import {
  AllocateBedModal,
  BedDetailModal,
  RoomFormModal,
  RoomOverviewDrawer,
} from '../components/RoomModals';
import {
  ROOM_BED_STORAGE_KEY,
  BED_STATUS,
  ROOM_TYPES,
  buildInitialRoomBedState,
} from '../data/roomBedData';

function loadRoomBedState() {
  try {
    const raw = localStorage.getItem(ROOM_BED_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const hasLegacyAc = Array.isArray(parsed?.rooms) && parsed.rooms.some((r) => /ac/i.test(r.roomType));
      if (!hasLegacyAc) return parsed;
    }
  } catch {
    // Fallback to initial data
  }
  return buildInitialRoomBedState();
}

export default function RoomBedManagement({ currentUser, onShowToast }) {
  const [data, setData] = useState(loadRoomBedState);
  const role = currentUser?.role || 'MANAGER';
  const isStudent = role === 'STUDENT';
  const isAdmin = role === 'ADMIN';
  const canAllocateBeds = role === 'MANAGER';
  const canManageRooms = isAdmin;

  // Filters
  const [buildingFilter, setBuildingFilter] = useState('all');
  const [floorFilter, setFloorFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals
  const [allocateModal, setAllocateModal] = useState({
    open: false,
    roomId: null,
    bedId: null,
    studentId: null,
  });
  const [bedDetail, setBedDetail] = useState({ open: false, bedId: null, roomId: null });
  const [roomOverview, setRoomOverview] = useState({ open: false, roomId: null });
  const [roomModal, setRoomModal] = useState({
    open: false,
    editingRoom: null,
    defaultBuildingId: null,
    defaultFloorId: null,
  });

  useEffect(() => {
    try {
      localStorage.setItem(ROOM_BED_STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors
    }
  }, [data]);

  const buildingsMap = useMemo(
    () => Object.fromEntries(data.buildings.map((b) => [b.id, b])),
    [data.buildings]
  );
  const floorsMap = useMemo(
    () => Object.fromEntries(data.floors.map((f) => [f.id, f])),
    [data.floors]
  );
  const roomsMap = useMemo(
    () => Object.fromEntries(data.rooms.map((r) => [r.id, r])),
    [data.rooms]
  );
  const studentsMap = useMemo(
    () => Object.fromEntries(data.students.map((s) => [s.id, s])),
    [data.students]
  );

  const bedsByRoom = useMemo(() => {
    const map = {};
    data.beds.forEach((bed) => {
      if (!map[bed.roomId]) map[bed.roomId] = [];
      map[bed.roomId].push(bed);
    });
    return map;
  }, [data.beds]);

  const unassignedStudents = useMemo(() => {
    const occupiedStudentIds = new Set(
      data.beds.filter((b) => b.status === BED_STATUS.OCCUPIED && b.studentId).map((b) => b.studentId)
    );
    return data.students.filter((s) => !occupiedStudentIds.has(s.id));
  }, [data.students, data.beds]);

  const availableBeds = useMemo(
    () => data.beds.filter((b) => b.status === BED_STATUS.AVAILABLE),
    [data.beds]
  );

  const occupiedCount = data.beds.filter((b) => b.status === BED_STATUS.OCCUPIED).length;
  const availableCount = availableBeds.length;
  const reservedCount = data.beds.filter((b) => b.status === BED_STATUS.RESERVED).length;
  const maintenanceCount = data.beds.filter((b) => b.status === BED_STATUS.MAINTENANCE).length;

  const floorsForFilter = useMemo(() => {
    if (buildingFilter === 'all') return data.floors;
    return data.floors.filter((f) => f.buildingId === buildingFilter);
  }, [data.floors, buildingFilter]);

  const filteredRooms = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return data.rooms.filter((room) => {
      if (buildingFilter !== 'all' && room.buildingId !== buildingFilter) return false;
      if (floorFilter !== 'all' && room.floorId !== floorFilter) return false;
      if (typeFilter !== 'all' && room.roomType !== typeFilter) return false;

      const roomBeds = bedsByRoom[room.id] || [];
      if (statusFilter !== 'all' && !roomBeds.some((b) => b.status === statusFilter)) {
        return false;
      }

      if (q) {
        const roomMatches = room.roomNumber.toLowerCase().includes(q);
        const studentMatches = roomBeds.some((b) => {
          if (!b.studentId) return false;
          const stu = studentsMap[b.studentId];
          return stu && stu.name.toLowerCase().includes(q);
        });
        if (!roomMatches && !studentMatches) return false;
      }

      return true;
    });
  }, [data.rooms, buildingFilter, floorFilter, typeFilter, statusFilter, searchQuery, bedsByRoom, studentsMap]);

  const appendHistory = (title, action) => ({
    id: `hist-${Date.now()}`,
    title,
    action,
    time: 'Just now',
  });

  const handleConfirmAllocate = ({ studentId, roomId, bedId, startDate }) => {
    const alreadyAllocated = data.beds.some(
      (b) => b.status === BED_STATUS.OCCUPIED && b.studentId === studentId
    );
    if (alreadyAllocated) {
      onShowToast?.('Student already has an active bed allocation.', true);
      return;
    }

    const targetBed = data.beds.find((b) => b.id === bedId);
    if (!targetBed || targetBed.status !== BED_STATUS.AVAILABLE) {
      onShowToast?.('Selected bed is no longer available.', true);
      return;
    }

    const student = studentsMap[studentId];
    const room = roomsMap[roomId];

    setData((prev) => ({
      ...prev,
      beds: prev.beds.map((b) =>
        b.id === bedId
          ? { ...b, status: BED_STATUS.OCCUPIED, studentId, startDate }
          : b
      ),
      history: [
        appendHistory(`${student.name} allocated to Room ${room.roomNumber} • Bed ${targetBed.bedNumber}`, 'Allocated'),
        ...prev.history,
      ],
    }));
    setAllocateModal({ open: false, roomId: null, bedId: null });
    onShowToast?.(`Allocated Room ${room.roomNumber} • Bed ${targetBed.bedNumber} to ${student.name}.`);
  };

  const handleTransferBed = (fromBedId, toBedId) => {
    const fromBed = data.beds.find((b) => b.id === fromBedId);
    const toBed = data.beds.find((b) => b.id === toBedId);
    if (!fromBed || !toBed || toBed.status !== BED_STATUS.AVAILABLE || !fromBed.studentId) {
      onShowToast?.('Unable to complete transfer. Target bed must be available.', true);
      return;
    }

    const student = studentsMap[fromBed.studentId];
    const fromRoom = roomsMap[fromBed.roomId];
    const toRoom = roomsMap[toBed.roomId];
    const today = new Date().toISOString().slice(0, 10);

    setData((prev) => ({
      ...prev,
      beds: prev.beds.map((b) => {
        if (b.id === fromBedId) {
          return { ...b, status: BED_STATUS.AVAILABLE, studentId: null, startDate: null };
        }
        if (b.id === toBedId) {
          return { ...b, status: BED_STATUS.OCCUPIED, studentId: fromBed.studentId, startDate: today };
        }
        return b;
      }),
      history: [
        appendHistory(
          `${student.name} transferred from Room ${fromRoom.roomNumber} (B${fromBed.bedNumber}) to Room ${toRoom.roomNumber} (B${toBed.bedNumber})`,
          'Transferred'
        ),
        ...prev.history,
      ],
    }));
    setBedDetail({ open: false, bedId: null, roomId: null });
    onShowToast?.(`Transferred ${student.name} to Room ${toRoom.roomNumber} • Bed ${toBed.bedNumber}.`);
  };

  const handleCheckoutBed = (bedId, nextStatus) => {
    const bed = data.beds.find((b) => b.id === bedId);
    if (!bed) return;
    const student = bed.studentId ? studentsMap[bed.studentId] : null;
    const room = roomsMap[bed.roomId];

    setData((prev) => ({
      ...prev,
      beds: prev.beds.map((b) =>
        b.id === bedId ? { ...b, status: nextStatus, studentId: null, startDate: null } : b
      ),
      history: [
        appendHistory(
          `${student?.name || 'Student'} checked out from Room ${room.roomNumber} • Bed ${bed.bedNumber} (${nextStatus})`,
          'Checked Out'
        ),
        ...prev.history,
      ],
    }));
    setBedDetail({ open: false, bedId: null, roomId: null });
    onShowToast?.(`Bed ${bed.bedNumber} in Room ${room.roomNumber} released as ${nextStatus}.`);
  };

  const handleChangeBedStatus = (bedId, nextStatus) => {
    const bed = data.beds.find((b) => b.id === bedId);
    if (!bed) return;
    const room = roomsMap[bed.roomId];
    setData((prev) => ({
      ...prev,
      beds: prev.beds.map((b) => (b.id === bedId ? { ...b, status: nextStatus } : b)),
      history: [
        appendHistory(`Room ${room.roomNumber} • Bed ${bed.bedNumber} marked ${nextStatus}`, nextStatus),
        ...prev.history,
      ],
    }));
    setBedDetail({ open: false, bedId: null, roomId: null });
    onShowToast?.(`Room ${room.roomNumber} • Bed ${bed.bedNumber} marked ${nextStatus}.`);
  };

  const handleSaveRoom = (payload) => {
    if (payload.id) {
      const existingRoomBeds = bedsByRoom[payload.id] || [];
      const occupiedInRoom = existingRoomBeds.filter((b) => b.status === BED_STATUS.OCCUPIED).length;

      if (payload.capacity < occupiedInRoom) {
        onShowToast?.(
          `Room ${payload.roomNumber} has ${occupiedInRoom} occupied beds. Check out a student before reducing capacity.`,
          true
        );
        return;
      }

      let updatedBedsForRoom = [...existingRoomBeds];
      if (payload.capacity > existingRoomBeds.length) {
        const existingNums = new Set(existingRoomBeds.map((b) => Number(b.bedNumber)));
        let nextNum = 1;
        while (updatedBedsForRoom.length < payload.capacity) {
          while (existingNums.has(nextNum)) nextNum += 1;
          existingNums.add(nextNum);
          updatedBedsForRoom.push({
            id: `bed-${payload.id}-${nextNum}-${Date.now()}`,
            roomId: payload.id,
            bedNumber: String(nextNum),
            status: BED_STATUS.AVAILABLE,
            studentId: null,
            startDate: null,
          });
        }
      } else if (payload.capacity < existingRoomBeds.length) {
        // Remove unoccupied beds from the end until capacity matches
        const toRemoveCount = existingRoomBeds.length - payload.capacity;
        let removed = 0;
        updatedBedsForRoom = [...existingRoomBeds]
          .reverse()
          .filter((b) => {
            if (removed < toRemoveCount && b.status !== BED_STATUS.OCCUPIED) {
              removed += 1;
              return false;
            }
            return true;
          })
          .reverse();
      }

      setData((prev) => ({
        ...prev,
        rooms: prev.rooms.map((r) =>
          r.id === payload.id
            ? {
                ...r,
                buildingId: payload.buildingId,
                floorId: payload.floorId,
                roomNumber: payload.roomNumber,
                roomType: payload.roomType,
                capacity: payload.capacity,
                monthlyRent: payload.monthlyRent,
                facilities: payload.facilities,
              }
            : r
        ),
        beds: [
          ...prev.beds.filter((b) => b.roomId !== payload.id),
          ...updatedBedsForRoom,
        ],
        history: [
          appendHistory(
            `Updated Room ${payload.roomNumber} (${payload.capacity} beds)`,
            'Room'
          ),
          ...prev.history,
        ],
      }));
      onShowToast?.(`Updated Room ${payload.roomNumber} (${payload.capacity} beds).`);
    } else {
      const newRoomId = `rm-${Date.now()}`;
      const newRoom = {
        id: newRoomId,
        buildingId: payload.buildingId,
        floorId: payload.floorId,
        roomNumber: payload.roomNumber,
        roomType: payload.roomType,
        capacity: payload.capacity,
        monthlyRent: payload.monthlyRent,
        facilities: payload.facilities,
      };
      const newBeds = Array.from({ length: payload.capacity }, (_, idx) => ({
        id: `bed-${newRoomId}-${idx + 1}`,
        roomId: newRoomId,
        bedNumber: String(idx + 1),
        status: BED_STATUS.AVAILABLE,
        studentId: null,
        startDate: null,
      }));
      setData((prev) => ({
        ...prev,
        rooms: [...prev.rooms, newRoom],
        beds: [...prev.beds, ...newBeds],
        history: [
          appendHistory(`Added Room ${payload.roomNumber} (${payload.capacity} beds)`, 'Room'),
          ...prev.history,
        ],
      }));
      // Ensure the newly created room is immediately visible
      if (buildingFilter !== 'all' && buildingFilter !== payload.buildingId) {
        setBuildingFilter(payload.buildingId);
      }
      if (floorFilter !== 'all' && floorFilter !== payload.floorId) {
        setFloorFilter('all');
      }
      if (typeFilter !== 'all' && typeFilter !== payload.roomType) {
        setTypeFilter('all');
      }
      if (searchQuery) {
        setSearchQuery('');
      }
      onShowToast?.(`Created Room ${payload.roomNumber} with ${payload.capacity} available beds.`);
    }
    setRoomModal({ open: false, editingRoom: null, defaultBuildingId: null, defaultFloorId: null });
  };

  const handleAddFloor = (buildingId) => {
    const bFloors = data.floors.filter((f) => f.buildingId === buildingId);
    const nextNum =
      bFloors.length > 0 ? Math.max(...bFloors.map((f) => f.floorNumber)) + 1 : 1;
    const newFloor = {
      id: `fl-${buildingId}-${Date.now()}`,
      buildingId,
      floorNumber: nextNum,
      label: `Floor ${nextNum}`,
    };
    const bName = buildingsMap[buildingId]?.name || 'Block';
    setData((prev) => ({
      ...prev,
      floors: [...prev.floors, newFloor],
      history: [appendHistory(`Added ${newFloor.label} to ${bName}`, 'Room'), ...prev.history],
    }));
    onShowToast?.(`Added ${newFloor.label} to ${bName}.`);
  };

  const handleAddBlock = () => {
    const nextLetter = String.fromCharCode(65 + data.buildings.length); // A, B, C...
    const blockId = `blk-${nextLetter.toLowerCase()}-${Date.now()}`;
    const newBlock = { id: blockId, name: `Block ${nextLetter}` };
    const newFloor = {
      id: `fl-${blockId}-1`,
      buildingId: blockId,
      floorNumber: 1,
      label: 'Floor 1',
    };
    setData((prev) => ({
      ...prev,
      buildings: [...prev.buildings, newBlock],
      floors: [...prev.floors, newFloor],
      history: [appendHistory(`Added ${newBlock.name} with Floor 1`, 'Room'), ...prev.history],
    }));
    onShowToast?.(`Added ${newBlock.name} with Floor 1.`);
  };

  const handleDeleteRoom = (room) => {
    const roomBeds = bedsByRoom[room.id] || [];
    if (roomBeds.some((b) => b.status === BED_STATUS.OCCUPIED)) {
      onShowToast?.('Cannot delete a room that has occupied beds.', true);
      return;
    }
    setData((prev) => ({
      ...prev,
      rooms: prev.rooms.filter((r) => r.id !== room.id),
      beds: prev.beds.filter((b) => b.roomId !== room.id),
      history: [appendHistory(`Deleted Room ${room.roomNumber}`, 'Room'), ...prev.history],
    }));
    setRoomModal({
      open: false,
      editingRoom: null,
      defaultBuildingId: null,
      defaultFloorId: null,
    });
    onShowToast?.(`Deleted Room ${room.roomNumber}.`);
  };

  const handleResetFilters = () => {
    setBuildingFilter('all');
    setFloorFilter('all');
    setTypeFilter('all');
    setStatusFilter('all');
    setSearchQuery('');
  };

  const activeBedObj = bedDetail.bedId ? data.beds.find((b) => b.id === bedDetail.bedId) : null;
  const activeRoomObj = bedDetail.roomId ? roomsMap[bedDetail.roomId] : null;
  const overviewRoomObj = roomOverview.roomId ? roomsMap[roomOverview.roomId] : null;

  if (isStudent) {
    return (
      <StudentRoomView
        currentUser={currentUser}
        students={data.students}
        beds={data.beds}
        roomsMap={roomsMap}
        buildingsMap={buildingsMap}
        floorsMap={floorsMap}
      />
    );
  }

  const estimatedMonthlyRevenue = data.beds.reduce((sum, b) => {
    if (b.status !== BED_STATUS.OCCUPIED) return sum;
    const rm = roomsMap[b.roomId];
    return sum + (rm ? Number(rm.monthlyRent) : 0);
  }, 0);

  return (
    <div className="d-flex flex-column gap-4">
      {isAdmin ? (
        <section
          className="ta-card py-2 px-3 d-flex flex-wrap align-items-center justify-content-between gap-2"
          aria-label="Admin Infrastructure Overview"
          style={{ backgroundColor: 'var(--ta-brand-soft)', borderColor: '#d1e0ff' }}
        >
          <div className="small text-dark">
            <strong>Admin Monitor:</strong> Oversee hostel occupancy, block capacity, rent
            revenue, and configure rooms. Bed allocation is handled by the Warden.
          </div>
          <div className="d-flex flex-wrap align-items-center gap-3 small fw-semibold text-dark">
            <span className="text-nowrap">Blocks: {data.buildings.length}</span>
            <span className="text-nowrap">Floors: {data.floors.length}</span>
            <span className="text-nowrap" style={{ color: 'var(--ta-brand)' }}>
              Occupied Rent: ₹{estimatedMonthlyRevenue.toLocaleString('en-IN')}/mo
            </span>
          </div>
        </section>
      ) : (
        <section
          className="ta-card py-2 px-3 d-flex flex-wrap align-items-center justify-content-between gap-2"
          aria-label="Warden Room Allocator Overview"
          style={{ backgroundColor: 'var(--ta-brand-soft)', borderColor: '#d1e0ff' }}
        >
          <div className="small text-dark">
            <strong>Warden Room Allocator:</strong> View available rooms, allocate beds to
            students, transfer occupants, and update bed status.
          </div>
          <div className="d-flex flex-wrap align-items-center gap-3 small fw-semibold text-dark">
            <span className="text-nowrap">Available Beds: {availableCount}</span>
            <span className="text-nowrap">Occupied: {occupiedCount}</span>
            <span className="text-nowrap" style={{ color: 'var(--ta-brand)' }}>
              Pending Students: {unassignedStudents.length}
            </span>
          </div>
        </section>
      )}

      {/* ROW 1: 4-metric Summary Card (left 8) + Quick Action Cards (right 4) */}
      <div className="row g-4 align-items-stretch">
        <div className="col-12 col-xl-8">
          <RoomSummaryCard
            totalRooms={data.rooms.length}
            totalBeds={data.beds.length}
            occupiedBeds={occupiedCount}
            availableBeds={availableCount}
          />
        </div>
        <div className="col-12 col-xl-4">
          <RoomQuickActions
            canAllocateBeds={canAllocateBeds}
            canManageRooms={canManageRooms}
            onAllocateBed={() => setAllocateModal({ open: true, roomId: null, bedId: null })}
            onAddRoom={() =>
              setRoomModal({
                open: true,
                editingRoom: null,
                defaultBuildingId: buildingFilter !== 'all' ? buildingFilter : null,
                defaultFloorId: floorFilter !== 'all' ? floorFilter : null,
              })
            }
          />
        </div>
      </div>

      {/* FILTER BAR WITH BLOCK PILL TABS */}
      <section className="ta-card py-3 d-flex flex-column gap-3" aria-label="Filter Rooms and Beds">
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
          <div className="d-flex flex-wrap align-items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setBuildingFilter('all');
                setFloorFilter('all');
              }}
              className={`btn btn-sm rounded-pill px-3 fw-semibold rbm-pill-tab ${
                buildingFilter === 'all' ? 'active' : ''
              }`}
            >
              All Blocks ({data.rooms.length})
            </button>
            {data.buildings.map((b) => {
              const count = data.rooms.filter((r) => r.buildingId === b.id).length;
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => {
                    setBuildingFilter(b.id);
                    setFloorFilter('all');
                  }}
                  className={`btn btn-sm rounded-pill px-3 fw-semibold rbm-pill-tab ${
                    buildingFilter === b.id ? 'active' : ''
                  }`}
                >
                  {b.name} ({count})
                </button>
              );
            })}
            {isAdmin && (
              <button
                type="button"
                onClick={handleAddBlock}
                className="btn btn-sm rounded-pill px-3 fw-semibold text-primary"
                style={{
                  border: '1px dashed #93c5fd',
                  backgroundColor: '#eff6ff',
                }}
              >
                + Add Block
              </button>
            )}
          </div>

          {!isAdmin && unassignedStudents.length > 0 && (
            <div className="d-flex flex-wrap align-items-center gap-1" style={{ fontSize: '0.75rem' }}>
              <span className="text-muted fw-medium me-1">Pending Students:</span>
              {unassignedStudents.slice(0, 3).map((stu) => (
                <button
                  key={stu.id}
                  type="button"
                  onClick={() =>
                    setAllocateModal({
                      open: true,
                      roomId: null,
                      bedId: null,
                      studentId: stu.id,
                    })
                  }
                  className="btn btn-sm px-2 py-0 rounded-pill fw-semibold"
                  style={{
                    backgroundColor: '#eff4ff',
                    color: '#1662e8',
                    border: '1px solid #bfdbfe',
                    fontSize: '0.72rem',
                    lineHeight: '22px',
                  }}
                >
                  + {stu.name}
                </button>
              ))}
              {unassignedStudents.length > 3 && (
                <span className="text-muted">+{unassignedStudents.length - 3} more</span>
              )}
            </div>
          )}
        </div>

        <div className="row g-2 align-items-center">
          <div className="col-6 col-md-3">
            <select
              className="form-select form-select-sm"
              aria-label="Filter by Floor"
              value={floorFilter}
              onChange={(e) => setFloorFilter(e.target.value)}
            >
              <option value="all">All Floors</option>
              {floorsForFilter.map((f) => (
                <option key={f.id} value={f.id}>
                  {buildingsMap[f.buildingId]?.name} • {f.label}
                </option>
              ))}
            </select>
          </div>

          <div className="col-6 col-md-3">
            <select
              className="form-select form-select-sm"
              aria-label="Filter by Room Type"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="all">All Room Types</option>
              {ROOM_TYPES.map((t) => (
                <option key={t.id} value={t.label}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          {!isAdmin && (
            <div className="col-6 col-md-2">
              <select
                className="form-select form-select-sm"
                aria-label="Filter by Bed Status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">All Statuses</option>
                {Object.values(BED_STATUS).map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className={`col-12 ${isAdmin ? 'col-md-6' : 'col-md-4'} d-flex gap-2`}>
            <div className="input-group input-group-sm">
              <span className="input-group-text bg-white border-end-0 text-muted">
                <Search size={14} />
              </span>
              <input
                type="search"
                className="form-control border-start-0"
                placeholder={isAdmin ? 'Search room number...' : 'Search room or student...'}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            {(buildingFilter !== 'all' ||
              floorFilter !== 'all' ||
              typeFilter !== 'all' ||
              statusFilter !== 'all' ||
              searchQuery) && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="btn btn-sm btn-ta-outline d-inline-flex align-items-center gap-1 flex-shrink-0"
                title="Reset filters"
              >
                <RotateCcw size={13} />
              </button>
            )}
          </div>
        </div>
      </section>

      {isAdmin ? (
        /* ADMIN VIEW: Full-width Building-Floor Grid (with all room, bed, rent & edit/delete info) + Revenue & Occupancy Row */
        <>
          <BuildingFloorRoomGrid
            buildings={
              buildingFilter === 'all'
                ? data.buildings
                : data.buildings.filter((b) => b.id === buildingFilter)
            }
            floors={data.floors}
            rooms={filteredRooms}
            bedsByRoom={bedsByRoom}
            canManageRooms={true}
            onAddRoom={(bId, fId) =>
              setRoomModal({
                open: true,
                editingRoom: null,
                defaultBuildingId: bId,
                defaultFloorId: fId,
              })
            }
            onAddFloor={handleAddFloor}
            onSelectRoom={(room) =>
              setRoomModal({
                open: true,
                editingRoom: room,
                defaultBuildingId: null,
                defaultFloorId: null,
              })
            }
            onDeleteRoom={handleDeleteRoom}
          />

          <div className="row g-4 align-items-stretch">
            <div className="col-12 col-xl-6">
              <AdminRevenueCard
                buildings={data.buildings}
                rooms={data.rooms}
                beds={data.beds}
              />
            </div>
            <div className="col-12 col-xl-6">
              <OccupancyChart
                occupiedCount={occupiedCount}
                availableCount={availableCount}
                reservedCount={reservedCount}
                maintenanceCount={maintenanceCount}
                buildings={data.buildings}
                rooms={data.rooms}
                beds={data.beds}
              />
            </div>
          </div>
        </>
      ) : (
        /* WARDEN VIEW: Full-width Compact Bed Map + Equal-height Occupancy & Allocation Log Row */
        <>
          <BedAvailabilityGrid
            buildings={
              buildingFilter === 'all'
                ? data.buildings
                : data.buildings.filter((b) => b.id === buildingFilter)
            }
            floors={data.floors}
            rooms={filteredRooms}
            bedsByRoom={bedsByRoom}
            studentsMap={studentsMap}
            canAllocateBeds={canAllocateBeds}
            onSelectBed={(bed, room) =>
              setBedDetail({ open: true, bedId: bed.id, roomId: room.id })
            }
            onSelectRoom={(room) => setRoomOverview({ open: true, roomId: room.id })}
          />

          <AllocationHistoryCard history={data.history} />
        </>
      )}

      {/* Modals */}
      <AllocateBedModal
        isOpen={allocateModal.open}
        onClose={() =>
          setAllocateModal({ open: false, roomId: null, bedId: null, studentId: null })
        }
        initialRoomId={allocateModal.roomId}
        initialBedId={allocateModal.bedId}
        initialStudentId={allocateModal.studentId}
        buildings={data.buildings}
        floors={data.floors}
        rooms={data.rooms}
        beds={data.beds}
        unassignedStudents={unassignedStudents}
        onConfirmAllocate={handleConfirmAllocate}
      />

      <RoomOverviewDrawer
        isOpen={roomOverview.open}
        onClose={() => setRoomOverview({ open: false, roomId: null })}
        room={overviewRoomObj}
        buildingName={overviewRoomObj ? buildingsMap[overviewRoomObj.buildingId]?.name : ''}
        floorName={overviewRoomObj ? floorsMap[overviewRoomObj.floorId]?.label : ''}
        roomBeds={overviewRoomObj ? bedsByRoom[overviewRoomObj.id] || [] : []}
        studentsMap={studentsMap}
        onSelectBed={(bed, room) => {
          setRoomOverview({ open: false, roomId: null });
          setBedDetail({ open: true, bedId: bed.id, roomId: room.id });
        }}
        onOpenAllocateForBed={(roomId, bedId) => {
          setRoomOverview({ open: false, roomId: null });
          setAllocateModal({ open: true, roomId, bedId, studentId: null });
        }}
      />

      <BedDetailModal
        isOpen={bedDetail.open}
        onClose={() => setBedDetail({ open: false, bedId: null, roomId: null })}
        bed={activeBedObj}
        room={activeRoomObj}
        buildingName={activeRoomObj ? buildingsMap[activeRoomObj.buildingId]?.name : ''}
        floorName={activeRoomObj ? floorsMap[activeRoomObj.floorId]?.label : ''}
        student={activeBedObj?.studentId ? studentsMap[activeBedObj.studentId] : null}
        availableBeds={availableBeds}
        roomsMap={roomsMap}
        onOpenAllocateForBed={(roomId, bedId) => {
          setBedDetail({ open: false, bedId: null, roomId: null });
          setAllocateModal({ open: true, roomId, bedId });
        }}
        onTransferBed={handleTransferBed}
        onCheckoutBed={handleCheckoutBed}
        onChangeBedStatus={handleChangeBedStatus}
      />

      <RoomFormModal
        isOpen={roomModal.open}
        onClose={() =>
          setRoomModal({
            open: false,
            editingRoom: null,
            defaultBuildingId: null,
            defaultFloorId: null,
          })
        }
        editingRoom={roomModal.editingRoom}
        defaultBuildingId={roomModal.defaultBuildingId}
        defaultFloorId={roomModal.defaultFloorId}
        buildings={data.buildings}
        floors={data.floors}
        existingRooms={data.rooms}
        onSaveRoom={handleSaveRoom}
        onDeleteRoom={handleDeleteRoom}
      />
    </div>
  );
}
