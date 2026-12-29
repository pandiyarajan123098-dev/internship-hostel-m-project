export const ROOM_BED_STORAGE_KEY = 'codespark_room_bed_v5';

export const BED_STATUS = {
  AVAILABLE: 'Available',
  OCCUPIED: 'Occupied',
  RESERVED: 'Reserved',
  MAINTENANCE: 'Maintenance',
};

export const ROOM_TYPES = [
  { id: 'single', label: 'Single Room', defaultCapacity: 1, defaultRent: 4500 },
  { id: 'double', label: '2-Sharing (Double)', defaultCapacity: 2, defaultRent: 3500 },
  { id: 'triple', label: '3-Sharing (Triple)', defaultCapacity: 3, defaultRent: 3000 },
  { id: 'quad', label: '4-Sharing (Quad)', defaultCapacity: 4, defaultRent: 2500 },
  { id: 'dorm', label: '6-Sharing Dormitory', defaultCapacity: 6, defaultRent: 2000 },
];

export const FACILITY_OPTIONS = [
  'Wi-Fi',
  'Study Desk & Chair',
  'Wardrobe / Locker',
  'Attached Bath',
  'Power Backup',
];

export const INITIAL_BUILDINGS = [
  { id: 'blk-a', name: 'Block A' },
  { id: 'blk-b', name: 'Block B' },
];

export const INITIAL_FLOORS = [
  { id: 'fl-a1', buildingId: 'blk-a', floorNumber: 1, label: 'Floor 1' },
  { id: 'fl-a2', buildingId: 'blk-a', floorNumber: 2, label: 'Floor 2' },
  { id: 'fl-b1', buildingId: 'blk-b', floorNumber: 1, label: 'Floor 1' },
  { id: 'fl-b2', buildingId: 'blk-b', floorNumber: 2, label: 'Floor 2' },
];

export const INITIAL_STUDENTS = [
  { id: 'stu-1', studentCode: 'STU-2026-001', name: 'Rahul Verma', course: 'B.Tech CSE', phone: '+91 98765 43210' },
  { id: 'stu-2', studentCode: 'STU-2026-002', name: 'Priya Sharma', course: 'MBA Finance', phone: '+91 98765 43211' },
  { id: 'stu-3', studentCode: 'STU-2026-003', name: 'Arun D', course: 'B.Tech ECE', phone: '+91 98765 43212' },
  { id: 'stu-4', studentCode: 'STU-2026-004', name: 'Sneha Nair', course: 'B.Sc Data Science', phone: '+91 98765 43213' },
  { id: 'stu-5', studentCode: 'STU-2026-005', name: 'Vikram Singh', course: 'M.Tech AI', phone: '+91 98765 43214' },
  { id: 'stu-6', studentCode: 'STU-2026-006', name: 'Ananya Rao', course: 'BBA', phone: '+91 98765 43215' },
  { id: 'stu-7', studentCode: 'STU-2026-007', name: 'Karthik M', course: 'B.Tech Mech', phone: '+91 98765 43216' },
  { id: 'stu-8', studentCode: 'STU-2026-008', name: 'Divya Patel', course: 'BCA', phone: '+91 98765 43217' },
  { id: 'stu-9', studentCode: 'STU-2026-009', name: 'Rohan Verma', course: 'B.Tech IT', phone: '+91 98765 43218' },
  { id: 'stu-10', studentCode: 'STU-2026-010', name: 'Meera Iyer', course: 'MCA', phone: '+91 98765 43219' },
  { id: 'stu-11', studentCode: 'STU-2026-011', name: 'Siddharth Joshi', course: 'B.Tech Civil', phone: '+91 98765 43220' },
  { id: 'stu-12', studentCode: 'STU-2026-012', name: 'Neha Gupta', course: 'B.Com Hons', phone: '+91 98765 43221' },
  { id: 'stu-veera', studentCode: 'STU-2026-013', name: 'Veera', course: 'B.Tech CSE', phone: '+91 98765 43222' },
];

export const INITIAL_ROOMS = [
  {
    id: 'rm-101',
    buildingId: 'blk-a',
    floorId: 'fl-a1',
    roomNumber: '101',
    roomType: '4-Sharing (Quad)',
    capacity: 4,
    monthlyRent: 2500,
    facilities: ['Wi-Fi', 'Study Desk & Chair', 'Wardrobe / Locker'],
  },
  {
    id: 'rm-102',
    buildingId: 'blk-a',
    floorId: 'fl-a1',
    roomNumber: '102',
    roomType: '4-Sharing (Quad)',
    capacity: 4,
    monthlyRent: 2500,
    facilities: ['Wi-Fi', 'Study Desk & Chair', 'Wardrobe / Locker'],
  },
  {
    id: 'rm-103',
    buildingId: 'blk-a',
    floorId: 'fl-a1',
    roomNumber: '103',
    roomType: '4-Sharing (Quad)',
    capacity: 4,
    monthlyRent: 2500,
    facilities: ['Wi-Fi', 'Wardrobe / Locker'],
  },
  {
    id: 'rm-104',
    buildingId: 'blk-a',
    floorId: 'fl-a1',
    roomNumber: '104',
    roomType: '4-Sharing (Quad)',
    capacity: 4,
    monthlyRent: 2500,
    facilities: ['Wi-Fi', 'Study Desk & Chair'],
  },
  {
    id: 'rm-201',
    buildingId: 'blk-a',
    floorId: 'fl-a2',
    roomNumber: '201',
    roomType: '2-Sharing (Double)',
    capacity: 2,
    monthlyRent: 3500,
    facilities: ['Attached Bath', 'Wi-Fi', 'Study Desk & Chair', 'Wardrobe / Locker'],
  },
  {
    id: 'rm-202',
    buildingId: 'blk-a',
    floorId: 'fl-a2',
    roomNumber: '202',
    roomType: '3-Sharing (Triple)',
    capacity: 3,
    monthlyRent: 3000,
    facilities: ['Wi-Fi', 'Study Desk & Chair', 'Wardrobe / Locker'],
  },
  {
    id: 'rm-b101',
    buildingId: 'blk-b',
    floorId: 'fl-b1',
    roomNumber: 'B101',
    roomType: '2-Sharing (Double)',
    capacity: 2,
    monthlyRent: 3500,
    facilities: ['Attached Bath', 'Wi-Fi', 'Study Desk & Chair'],
  },
  {
    id: 'rm-b102',
    buildingId: 'blk-b',
    floorId: 'fl-b1',
    roomNumber: 'B102',
    roomType: 'Single Room',
    capacity: 1,
    monthlyRent: 4500,
    facilities: ['Attached Bath', 'Wi-Fi', 'Study Desk & Chair', 'Wardrobe / Locker'],
  },
];

export const INITIAL_BEDS = [
  // Room 101
  { id: 'bed-101-1', roomId: 'rm-101', bedNumber: '1', status: BED_STATUS.OCCUPIED, studentId: 'stu-1', startDate: '2026-08-01' },
  { id: 'bed-101-2', roomId: 'rm-101', bedNumber: '2', status: BED_STATUS.OCCUPIED, studentId: 'stu-2', startDate: '2026-08-05' },
  { id: 'bed-101-3', roomId: 'rm-101', bedNumber: '3', status: BED_STATUS.AVAILABLE, studentId: null, startDate: null },
  { id: 'bed-101-4', roomId: 'rm-101', bedNumber: '4', status: BED_STATUS.RESERVED, studentId: null, startDate: null },
  // Room 102
  { id: 'bed-102-1', roomId: 'rm-102', bedNumber: '1', status: BED_STATUS.OCCUPIED, studentId: 'stu-3', startDate: '2026-08-10' },
  { id: 'bed-102-2', roomId: 'rm-102', bedNumber: '2', status: BED_STATUS.OCCUPIED, studentId: 'stu-4', startDate: '2026-08-12' },
  { id: 'bed-102-3', roomId: 'rm-102', bedNumber: '3', status: BED_STATUS.OCCUPIED, studentId: 'stu-5', startDate: '2026-09-01' },
  { id: 'bed-102-4', roomId: 'rm-102', bedNumber: '4', status: BED_STATUS.MAINTENANCE, studentId: null, startDate: null },
  // Room 103
  { id: 'bed-103-1', roomId: 'rm-103', bedNumber: '1', status: BED_STATUS.AVAILABLE, studentId: null, startDate: null },
  { id: 'bed-103-2', roomId: 'rm-103', bedNumber: '2', status: BED_STATUS.AVAILABLE, studentId: null, startDate: null },
  { id: 'bed-103-3', roomId: 'rm-103', bedNumber: '3', status: BED_STATUS.AVAILABLE, studentId: null, startDate: null },
  { id: 'bed-103-4', roomId: 'rm-103', bedNumber: '4', status: BED_STATUS.AVAILABLE, studentId: null, startDate: null },
  // Room 104
  { id: 'bed-104-1', roomId: 'rm-104', bedNumber: '1', status: BED_STATUS.OCCUPIED, studentId: 'stu-6', startDate: '2026-09-15' },
  { id: 'bed-104-2', roomId: 'rm-104', bedNumber: '2', status: BED_STATUS.AVAILABLE, studentId: null, startDate: null },
  { id: 'bed-104-3', roomId: 'rm-104', bedNumber: '3', status: BED_STATUS.AVAILABLE, studentId: null, startDate: null },
  { id: 'bed-104-4', roomId: 'rm-104', bedNumber: '4', status: BED_STATUS.AVAILABLE, studentId: null, startDate: null },
  // Room 201
  { id: 'bed-201-1', roomId: 'rm-201', bedNumber: '1', status: BED_STATUS.OCCUPIED, studentId: 'stu-7', startDate: '2026-10-01' },
  { id: 'bed-201-2', roomId: 'rm-201', bedNumber: '2', status: BED_STATUS.AVAILABLE, studentId: null, startDate: null },
  // Room 202
  { id: 'bed-202-1', roomId: 'rm-202', bedNumber: '1', status: BED_STATUS.OCCUPIED, studentId: 'stu-8', startDate: '2026-10-10' },
  { id: 'bed-202-2', roomId: 'rm-202', bedNumber: '2', status: BED_STATUS.RESERVED, studentId: null, startDate: null },
  { id: 'bed-202-3', roomId: 'rm-202', bedNumber: '3', status: BED_STATUS.AVAILABLE, studentId: null, startDate: null },
  // Room B101
  { id: 'bed-b101-1', roomId: 'rm-b101', bedNumber: '1', status: BED_STATUS.OCCUPIED, studentId: 'stu-9', startDate: '2026-11-01' },
  { id: 'bed-b101-2', roomId: 'rm-b101', bedNumber: '2', status: BED_STATUS.AVAILABLE, studentId: null, startDate: null },
  // Room B102
  { id: 'bed-b102-1', roomId: 'rm-b102', bedNumber: '1', status: BED_STATUS.MAINTENANCE, studentId: null, startDate: null },
];

export const INITIAL_ALLOCATION_HISTORY = [
  {
    id: 'hist-1',
    title: 'Rohan Verma allocated to Room B101 • Bed 1',
    action: 'Allocated',
    time: 'Today, 10:15 AM',
  },
  {
    id: 'hist-2',
    title: 'Room 102 • Bed 4 marked Under Maintenance (Plumbing check)',
    action: 'Maintenance',
    time: 'Yesterday, 4:40 PM',
  },
  {
    id: 'hist-3',
    title: 'Divya Patel assigned to Room 202 • Bed 1',
    action: 'Allocated',
    time: 'Dec 26, 2026',
  },
  {
    id: 'hist-4',
    title: 'Room 101 • Bed 4 reserved for incoming transfer',
    action: 'Reserved',
    time: 'Dec 24, 2026',
  },
];

export function buildInitialRoomBedState() {
  return {
    buildings: INITIAL_BUILDINGS,
    floors: INITIAL_FLOORS,
    rooms: INITIAL_ROOMS,
    beds: INITIAL_BEDS,
    students: INITIAL_STUDENTS,
    history: INITIAL_ALLOCATION_HISTORY,
  };
}
