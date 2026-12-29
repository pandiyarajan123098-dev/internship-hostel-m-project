/**
 * TEMPORARY ISOLATED MOCK DATA — Fee Management Module
 * Replace this entire file by switching VITE_USE_MOCK_DATA=false in .env
 * and wiring response adapters inside src/services/feeService.js once the
 * Team Leader publishes the final FastAPI endpoints and schemas.
 */

export const MOCK_HOSTELS = [
  { id: "BLK-A", name: "Kaveri Hall (Block A)", block: "Block A" },
  { id: "BLK-B", name: "Vaigai Hall (Block B)", block: "Block B" },
  { id: "BLK-C", name: "Tamirabarani Hall (Block C)", block: "Block C" },
];

export const MOCK_DEPARTMENTS = ["CSE", "ECE", "EEE", "MECH", "CIVIL", "IT", "AI & DS"];
export const MOCK_YEARS = ["1st Year", "2nd Year", "3rd Year", "4th Year"];

export const MOCK_BILLING_PERIODS = [
  { code: "2026-12", label: "December 2026", dueDate: "2026-12-10" },
  { code: "2026-11", label: "November 2026", dueDate: "2026-11-10" },
  { code: "2026-10", label: "October 2026", dueDate: "2026-10-10" },
];

export const INITIAL_FEE_TYPES = [
  { id: "ft-rent", code: "HOSTEL_RENT", name: "Hostel Room Rent", recurring: true, active: true },
  { id: "ft-mess", code: "MESS_FEE", name: "Mess & Dining Fee", recurring: true, active: true },
  { id: "ft-maint", code: "MAINTENANCE", name: "Maintenance Fee", recurring: true, active: true },
  { id: "ft-sec", code: "SECURITY_DEP", name: "Security Deposit", recurring: false, active: true },
  { id: "ft-wifi", code: "WIFI_LAUNDRY", name: "Wi-Fi & Laundry", recurring: true, active: true },
];

export const INITIAL_FEE_STRUCTURES = [
  { id: "fs-1", name: "Single Room Rent", feeTypeId: "ft-rent", feeTypeName: "Hostel Room Rent", roomType: "Single", hostelId: "", frequency: "MONTHLY", amount: 5500, dueDay: 10, effectiveFrom: "2026-01-01", version: 1, active: true },
  { id: "fs-2", name: "Shared Room Rent", feeTypeId: "ft-rent", feeTypeName: "Hostel Room Rent", roomType: "Shared", hostelId: "", frequency: "MONTHLY", amount: 3800, dueDay: 10, effectiveFrom: "2026-01-01", version: 1, active: true },
  { id: "fs-3", name: "Dormitory Rent", feeTypeId: "ft-rent", feeTypeName: "Hostel Room Rent", roomType: "Dormitory", hostelId: "", frequency: "MONTHLY", amount: 2600, dueDay: 10, effectiveFrom: "2026-01-01", version: 1, active: true },
  { id: "fs-4", name: "Standard Mess Fee", feeTypeId: "ft-mess", feeTypeName: "Mess & Dining Fee", roomType: "", hostelId: "", frequency: "MONTHLY", amount: 3200, dueDay: 10, effectiveFrom: "2026-01-01", version: 1, active: true },
  { id: "fs-5", name: "Facility Maintenance", feeTypeId: "ft-maint", feeTypeName: "Maintenance Fee", roomType: "", hostelId: "", frequency: "MONTHLY", amount: 500, dueDay: 10, effectiveFrom: "2026-01-01", version: 1, active: true },
  { id: "fs-6", name: "Wi-Fi & Laundry", feeTypeId: "ft-wifi", feeTypeName: "Wi-Fi & Laundry", roomType: "", hostelId: "", frequency: "MONTHLY", amount: 300, dueDay: 10, effectiveFrom: "2026-01-01", version: 1, active: true },
];

const FIRST_NAMES = [
  "Aarav", "Ananya", "Arjun", "Bhavna", "Charan", "Deepika", "Divya", "Gokul",
  "Harini", "Ishaan", "Janani", "Karthik", "Kavya", "Keerthi", "Kiran", "Lakshmi",
  "Meena", "Nandini", "Nikhil", "Nithya", "Pranav", "Priya", "Rahul", "Rohan",
  "Sahana", "Sanjay", "Shreya", "Siddharth", "Sneha", "Surya", "Swathi", "Tanvi",
  "Varun", "Vidya", "Vignesh", "Vikram", "Vishnu", "Yamini", "Aishwarya", "Dinesh",
];
const LAST_NAMES = [
  "Nair", "Menon", "Reddy", "Sharma", "Patel", "Kumar", "Iyer", "Krishnan",
  "Rao", "Verma", "Gupta", "Raj", "Suresh", "Venkatesh", "Murugan", "Bhat",
  "Joshi", "Rajan", "Pillai", "Kulkarni", "Desai", "Chandran", "Prasad", "Selvam",
];
const ROOM_TYPES = ["Single", "Shared", "Shared", "Shared", "Dormitory"];
const RENT_MAP = { Single: 5500, Shared: 3800, Dormitory: 2600 };
const MODES = ["UPI", "BANK_TRANSFER", "CARD", "CASH"];

// Deterministic pseudo-random helper so demo metrics stay stable
function seeded(i) {
  const x = Math.sin(i * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

export function deriveStatus(total, paid, dueDate, refDate = "2026-12-28") {
  const balance = Math.max(0, Number((total - paid).toFixed(2)));
  if (balance === 0) return { balance: 0, status: "PAID", isOverdue: false };
  const isOverdue = dueDate < refDate;
  if (isOverdue) return { balance, status: "OVERDUE", isOverdue: true };
  if (paid > 0) return { balance, status: "PARTIALLY_PAID", isOverdue: false };
  return { balance, status: "PENDING", isOverdue: false };
}

export function buildMockStudentFees(count = 1050) {
  const rows = [];
  const receipts = [];
  let recSeq = 840;

  for (let i = 1; i <= count; i++) {
    const hostel = MOCK_HOSTELS[(i - 1) % 3];
    const roomType = ROOM_TYPES[i % ROOM_TYPES.length];
    const rent = RENT_MAP[roomType];
    const items = [
      { label: `Hostel Room Rent (${roomType})`, amount: rent },
      { label: "Mess & Dining Fee", amount: 3200 },
      { label: "Maintenance Fee", amount: 500 },
      { label: "Wi-Fi & Laundry", amount: 300 },
    ];
    const totalAmount = items.reduce((s, x) => s + x.amount, 0);
    const fname = FIRST_NAMES[(i * 7) % FIRST_NAMES.length];
    const lname = LAST_NAMES[(i * 11) % LAST_NAMES.length];
    const floor = ((i - 1) % 4) + 1;
    const roomNo = `${hostel.id.slice(-1)}-${floor}${String((i % 24) + 1).padStart(2, "0")}`;
    const dueDate = "2026-12-10";
    const r = seeded(i);

    let paidAmount = 0;
    if (i === 1) paidAmount = Math.round(totalAmount / 2); // STU-1001 partially paid
    else if (i === 2) paidAmount = totalAmount;
    else if (i === 3) paidAmount = 0;
    else if (r < 0.72) paidAmount = totalAmount;
    else if (r < 0.84) paidAmount = Math.round(totalAmount * 0.5);
    else paidAmount = 0;

    const { balance, status, isOverdue } = deriveStatus(totalAmount, paidAmount, dueDate);
    const studentCode = `STU-${1000 + i}`;
    const studentName = `${fname} ${lname}`;
    const restricted = isOverdue && paidAmount === 0 && i % 3 === 0;

    const payments = [];
    if (paidAmount > 0) {
      recSeq += 1;
      const mode = MODES[i % MODES.length];
      const payDay = String((i % 26) + 1).padStart(2, "0");
      const recNo = `REC-2026-${String(recSeq).padStart(5, "0")}`;
      const payObj = {
        id: `pay-${i}-1`,
        receiptNumber: recNo,
        studentCode,
        studentName,
        hostelName: hostel.name,
        roomNumber: roomNo,
        billingPeriod: "December 2026",
        feeAmount: totalAmount,
        previouslyPaid: 0,
        amount: paidAmount,
        remainingBalance: balance,
        paymentDate: `2026-12-${payDay}`,
        paymentMode: mode,
        transactionRef: mode === "CASH" ? "CASH-COUNTER" : `HF202612${String(recSeq).padStart(6, "0")}`,
        status: "ACTIVE",
        items,
      };
      payments.push(payObj);
      if (receipts.length < 250) receipts.push(payObj);
    }

    rows.push({
      id: `fee-${i}`,
      studentId: studentCode,
      studentName,
      department: MOCK_DEPARTMENTS[(i - 1) % MOCK_DEPARTMENTS.length],
      year: MOCK_YEARS[(i - 1) % MOCK_YEARS.length],
      hostelId: hostel.id,
      hostelName: hostel.name,
      roomNumber: roomNo,
      roomType,
      billingPeriodCode: "2026-12",
      billingPeriodLabel: "December 2026",
      totalAmount,
      paidAmount,
      balanceAmount: balance,
      dueDate,
      status,
      isOverdue,
      isPartiallyPaid: paidAmount > 0 && balance > 0,
      actionRestricted: restricted,
      restrictionReason: restricted
        ? `Overdue hostel fee balance for December 2026`
        : null,
      items,
      payments,
    });
  }

  return { rows, receipts };
}

export const INITIAL_NOTIFICATIONS = [
  {
    id: "n-1",
    role: "STUDENT",
    studentId: "STU-1001",
    title: "Payment Due Reminder — December 2026",
    message:
      "Your hostel fee payment of ₹3,900 is pending. Please complete your payment before 10 January 2027.",
    amountDue: 3900,
    dueDate: "2027-01-10",
    createdAt: "2026-12-27",
    read: false,
  },
  {
    id: "n-2",
    role: "STUDENT",
    studentId: "STU-1001",
    title: "Receipt Ready — REC-2026-00841",
    message:
      "Your partial payment of ₹3,900.00 for December 2026 has been recorded. Official receipt is available.",
    amountDue: 3900,
    dueDate: "2026-12-10",
    createdAt: "2026-12-05",
    read: true,
  },
  {
    id: "n-3",
    role: "WARDEN",
    hostelId: "BLK-A",
    title: "Overdue Fee Follow-Up — Block A",
    message:
      "Students in Kaveri Hall (Block A) have overdue balances for December 2026. Review restricted actions in your ledger.",
    amountDue: null,
    dueDate: "2026-12-28",
    createdAt: "2026-12-28",
    read: false,
  },
  {
    id: "n-4",
    role: "ADMIN",
    title: "December 2026 Billing Cycle Active",
    message: "1,050 student fee records are active. Reminders are deduplicated per student per day.",
    amountDue: null,
    dueDate: "2026-12-31",
    createdAt: "2026-12-28",
    read: false,
  },
];
