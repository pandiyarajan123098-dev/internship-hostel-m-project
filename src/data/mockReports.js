/**
 * TEMPORARY ISOLATED MOCK DATA — Financial Reports Module
 * Replaced cleanly once Team Leader provides live FastAPI report endpoints.
 */

export const MOCK_MONTHLY_SERIES_2026 = [
  { label: "Jan", fullLabel: "January 2026", income: 4820000, expenses: 1940000 },
  { label: "Feb", fullLabel: "February 2026", income: 5110000, expenses: 2050000 },
  { label: "Mar", fullLabel: "March 2026", income: 5940000, expenses: 1820000 },
  { label: "Apr", fullLabel: "April 2026", income: 4680000, expenses: 1790000 },
  { label: "May", fullLabel: "May 2026", income: 6250000, expenses: 2210000 },
  { label: "Jun", fullLabel: "June 2026", income: 5890000, expenses: 2080000 },
  { label: "Jul", fullLabel: "July 2026", income: 5610000, expenses: 1960000 },
  { label: "Aug", fullLabel: "August 2026", income: 6040000, expenses: 2140000 },
  { label: "Sep", fullLabel: "September 2026", income: 5720000, expenses: 1890000 },
  { label: "Oct", fullLabel: "October 2026", income: 6180000, expenses: 2170000 },
  { label: "Nov", fullLabel: "November 2026", income: 6420000, expenses: 2260000 },
  { label: "Dec", fullLabel: "December 2026", income: 6580000, expenses: 2190000 },
];

export const MOCK_WEEKLY_SERIES = [
  { label: "Mon 22", fullLabel: "Mon 22 Dec 2026", income: 184000, expenses: 42000 },
  { label: "Tue 23", fullLabel: "Tue 23 Dec 2026", income: 219000, expenses: 38500 },
  { label: "Wed 24", fullLabel: "Wed 24 Dec 2026", income: 162000, expenses: 54000 },
  { label: "Thu 25", fullLabel: "Thu 25 Dec 2026", income: 95000, expenses: 28000 },
  { label: "Fri 26", fullLabel: "Fri 26 Dec 2026", income: 248000, expenses: 46500 },
  { label: "Sat 27", fullLabel: "Sat 27 Dec 2026", income: 196000, expenses: 31000 },
  { label: "Sun 28", fullLabel: "Sun 28 Dec 2026", income: 142000, expenses: 24500 },
];

export const INITIAL_EXPENSES = [
  { id: "exp-1", category: "Food & Catering", description: "Mess groceries & fresh produce supply", vendor: "Annapoorna Provisions", date: "2026-12-26", mode: "BANK_TRANSFER", ref: "EXP-202612-001", hostelId: "BLK-A", amount: 342000, status: "ACTIVE" },
  { id: "exp-2", category: "Staff Wages", description: "Hostel cooks, wardens & security salaries", vendor: "Hostel Payroll", date: "2026-12-24", mode: "BANK_TRANSFER", ref: "EXP-202612-002", hostelId: "", amount: 268000, status: "ACTIVE" },
  { id: "exp-3", category: "Utilities", description: "Electricity & municipal water supply", vendor: "TANGEDCO / Metro Water", date: "2026-12-20", mode: "BANK_TRANSFER", ref: "EXP-202612-003", hostelId: "", amount: 158000, status: "ACTIVE" },
  { id: "exp-4", category: "Maintenance", description: "Plumbing, RO plant & electrical upkeep", vendor: "Campus Facilities Pvt Ltd", date: "2026-12-18", mode: "UPI", ref: "EXP-202612-004", hostelId: "BLK-B", amount: 74500, status: "ACTIVE" },
  { id: "exp-5", category: "Housekeeping", description: "Sanitation supplies & waste management", vendor: "CleanCare Services", date: "2026-12-15", mode: "UPI", ref: "EXP-202612-005", hostelId: "BLK-C", amount: 42000, status: "ACTIVE" },
  { id: "exp-6", category: "Internet & IT", description: "Fiber leased line & Wi-Fi AP support", vendor: "ACT Enterprise", date: "2026-12-12", mode: "CARD", ref: "EXP-202612-006", hostelId: "", amount: 31500, status: "ACTIVE" },
  { id: "exp-7", category: "Security", description: "CCTV maintenance & night patrol gear", vendor: "ShieldSec India", date: "2026-12-09", mode: "UPI", ref: "EXP-202612-007", hostelId: "", amount: 22000, status: "ACTIVE" },
];

export const EXPENSE_CATEGORIES = [
  "Food & Catering",
  "Staff Wages",
  "Utilities",
  "Maintenance",
  "Housekeeping",
  "Internet & IT",
  "Security",
  "Other",
];

export const MOCK_ROOM_OCCUPANCY = {
  totalRooms: 180,
  occupiedRooms: 168,
  availableRooms: 12,
  occupancyPct: 93.3,
  breakdown: [
    { roomType: "Single", rooms: 36, occupiedBeds: 70, capacity: 72, occupancyPct: 97, revenue: 385000 },
    { roomType: "Shared", rooms: 96, occupiedBeds: 540, capacity: 576, occupancyPct: 94, revenue: 2052000 },
    { roomType: "Dormitory", rooms: 48, occupiedBeds: 440, capacity: 576, occupancyPct: 76, revenue: 1144000 },
  ],
};

export const MOCK_YOY_PREVIOUS = {
  year: 2025,
  collected: 61800000,
  expenses: 22900000,
};
