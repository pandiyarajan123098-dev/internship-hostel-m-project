/**
 * Fee Management Service Layer
 * Cleanly isolates all data access from React UI components.
 * Currently backed by isolated mock state; swap live FastAPI adapters here when ready.
 */

import {
  buildMockStudentFees,
  deriveStatus,
  INITIAL_FEE_STRUCTURES,
  INITIAL_FEE_TYPES,
  INITIAL_NOTIFICATIONS,
  MOCK_BILLING_PERIODS,
  MOCK_DEPARTMENTS,
  MOCK_HOSTELS,
  MOCK_YEARS,
} from "../data/mockFees.js";
import { roundMoney } from "../utils/format.js";
import { apiRequest, ENDPOINTS, USE_MOCK_DATA } from "./apiConfig.js";

// In-memory store for mock mode only (never imported directly by UI components)
const mockStore = (() => {
  const { rows, receipts } = buildMockStudentFees(1050);
  return {
    rows,
    receipts,
    feeTypes: [...INITIAL_FEE_TYPES],
    structures: [...INITIAL_FEE_STRUCTURES],
    notifications: [...INITIAL_NOTIFICATIONS],
    usedIdempotencyKeys: new Map(),
    usedTransactionRefs: new Set(
      receipts.filter((r) => r.transactionRef && r.transactionRef !== "CASH-COUNTER").map((r) => r.transactionRef)
    ),
    nextRecSeq: 2000,
  };
})();

export function getFeeMeta() {
  if (!USE_MOCK_DATA) {
    return {
      hostels: MOCK_HOSTELS,
      departments: MOCK_DEPARTMENTS,
      years: MOCK_YEARS,
      billingPeriods: MOCK_BILLING_PERIODS,
    };
  }
  return {
    hostels: MOCK_HOSTELS,
    departments: MOCK_DEPARTMENTS,
    years: MOCK_YEARS,
    billingPeriods: MOCK_BILLING_PERIODS,
  };
}

export async function fetchFeeDashboardSummary({ hostelId = "", periodCode = "2026-12" } = {}) {
  if (!USE_MOCK_DATA) {
    // Integration point: map Team Leader's actual response fields here
    const qs = new URLSearchParams({ ...(hostelId && { hostel_id: hostelId }), period: periodCode });
    return apiRequest(`${ENDPOINTS.feeDashboard}?${qs.toString()}`);
  }

  const scoped = mockStore.rows.filter(
    (r) => (!hostelId || r.hostelId === hostelId) && (!periodCode || r.billingPeriodCode === periodCode)
  );
  let totalAssigned = 0;
  let totalCollected = 0;
  let totalPending = 0;
  let partialBalance = 0;
  let fullyPaid = 0;
  let partiallyPaid = 0;
  let unpaid = 0;
  let overdue = 0;

  for (const r of scoped) {
    totalAssigned += r.totalAmount;
    totalCollected += r.paidAmount;
    totalPending += r.balanceAmount;
    if (r.balanceAmount === 0) fullyPaid += 1;
    else if (r.paidAmount > 0) {
      partiallyPaid += 1;
      partialBalance += r.balanceAmount;
      if (r.isOverdue) overdue += 1;
    } else {
      unpaid += 1;
      if (r.isOverdue) overdue += 1;
    }
  }

  const totalStudents = scoped.length;
  // Strictly separated metrics:
  const completionPercentage = totalStudents ? Number(((fullyPaid / totalStudents) * 100).toFixed(1)) : 0;
  const collectionPercentage = totalAssigned ? Number(((totalCollected / totalAssigned) * 100).toFixed(1)) : 0;

  return {
    periodLabel: MOCK_BILLING_PERIODS.find((p) => p.code === periodCode)?.label || "December 2026",
    totalStudents,
    totalAssigned: roundMoney(totalAssigned),
    totalCollected: roundMoney(totalCollected),
    totalPending: roundMoney(totalPending),
    partiallyPaidAmount: roundMoney(partialBalance),
    fullyPaidStudents: fullyPaid,
    partiallyPaidStudents: partiallyPaid,
    unpaidStudents: unpaid,
    overdueStudents: overdue,
    completionPercentage,
    collectionPercentage,
  };
}

export async function fetchStudentFeeLedger({
  search = "",
  hostelId = "",
  department = "",
  year = "",
  periodCode = "2026-12",
  status = "",
  sortBy = "pending_desc",
  page = 1,
  pageSize = 10,
} = {}) {
  if (!USE_MOCK_DATA) {
    const qs = new URLSearchParams({ search, hostel_id: hostelId, department, year, status, sort_by: sortBy, page, page_size: pageSize });
    return apiRequest(`${ENDPOINTS.feeLedger}?${qs.toString()}`);
  }

  const q = search.trim().toLowerCase();
  let filtered = mockStore.rows.filter((r) => {
    if (periodCode && r.billingPeriodCode !== periodCode) return false;
    if (hostelId && r.hostelId !== hostelId) return false;
    if (department && r.department !== department) return false;
    if (year && r.year !== year) return false;
    if (status === "PAID" && r.balanceAmount !== 0) return false;
    if (status === "PARTIALLY_PAID" && !(r.paidAmount > 0 && r.balanceAmount > 0)) return false;
    if (status === "PENDING" && !(r.paidAmount === 0 && r.balanceAmount > 0 && !r.isOverdue)) return false;
    if (status === "OVERDUE" && !r.isOverdue) return false;
    if (status === "UNPAID" && !(r.paidAmount === 0 && r.balanceAmount > 0)) return false;
    if (q) {
      return (
        r.studentName.toLowerCase().includes(q) ||
        r.studentId.toLowerCase().includes(q) ||
        r.roomNumber.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const sorters = {
    pending_desc: (a, b) => b.balanceAmount - a.balanceAmount || a.studentName.localeCompare(b.studentName),
    pending_asc: (a, b) => a.balanceAmount - b.balanceAmount || a.studentName.localeCompare(b.studentName),
    due_asc: (a, b) => a.dueDate.localeCompare(b.dueDate) || b.balanceAmount - a.balanceAmount,
    name_asc: (a, b) => a.studentName.localeCompare(b.studentName),
    id_asc: (a, b) => a.studentId.localeCompare(b.studentId),
  };
  filtered.sort(sorters[sortBy] || sorters.pending_desc);

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize;

  return {
    items: filtered.slice(start, start + pageSize),
    total,
    page: safePage,
    pageSize,
    totalPages,
  };
}

export async function fetchStudentOwnFees(studentCode = "STU-1001") {
  if (!USE_MOCK_DATA) {
    return apiRequest(ENDPOINTS.studentLedger(studentCode));
  }
  const row = mockStore.rows.find((r) => r.studentId === studentCode) || mockStore.rows[0];
  return row;
}

export async function fetchFeeTypesAndStructures() {
  if (!USE_MOCK_DATA) {
    const [types, structures] = await Promise.all([
      apiRequest(ENDPOINTS.feeTypes),
      apiRequest(ENDPOINTS.feeStructures),
    ]);
    return { types, structures };
  }
  return { types: [...mockStore.feeTypes], structures: [...mockStore.structures] };
}

export async function saveFeeStructure(payload, editingId = null) {
  if (!USE_MOCK_DATA) {
    return apiRequest(
      editingId ? `${ENDPOINTS.feeStructures}/${editingId}` : ENDPOINTS.feeStructures,
      { method: editingId ? "PATCH" : "POST", body: payload }
    );
  }
  if (editingId) {
    const idx = mockStore.structures.findIndex((s) => s.id === editingId);
    if (idx === -1) throw new Error("Fee structure not found");
    // Only updates future config — never alters existing generated fee rows
    mockStore.structures[idx] = {
      ...mockStore.structures[idx],
      ...payload,
      amount: roundMoney(payload.amount),
      version: mockStore.structures[idx].version + 1,
    };
    return mockStore.structures[idx];
  }
  const typeObj = mockStore.feeTypes.find((t) => t.id === payload.feeTypeId);
  const created = {
    id: `fs-${Date.now()}`,
    ...payload,
    feeTypeName: typeObj?.name || "Custom Fee",
    amount: roundMoney(payload.amount),
    version: 1,
    active: true,
  };
  mockStore.structures.unshift(created);
  return created;
}

export async function previewOrGenerateFees({ periodCode, periodLabel, dueDate, scope, hostelId, year, dryRun = true }) {
  if (!USE_MOCK_DATA) {
    return apiRequest(ENDPOINTS.generateFees, {
      method: "POST",
      body: { period_code: periodCode, due_date: dueDate, scope, hostel_id: hostelId, year, dry_run: dryRun },
    });
  }
  const targets = mockStore.rows.filter((r) => {
    if (scope === "HOSTEL" && hostelId) return r.hostelId === hostelId;
    if (scope === "YEAR" && year) return r.year === year;
    return true;
  });
  const alreadyExists = targets.filter((r) => r.billingPeriodCode === periodCode).length;
  const toGenerate = Math.max(0, targets.length - alreadyExists);
  const sampleAvg = 7800;

  return {
    dryRun,
    periodLabel,
    targetCount: targets.length,
    alreadyGenerated: alreadyExists,
    toGenerate,
    estimatedTotal: roundMoney(toGenerate * sampleAvg),
    message:
      toGenerate === 0
        ? `All ${targets.length} eligible student(s) already have fees generated for ${periodLabel}. Duplicates were prevented.`
        : `${dryRun ? "Preview ready:" : "Simulated generation complete:"} ${toGenerate} new charge(s) for ${periodLabel}.`,
  };
}

export async function recordPayment({ feeId, amount, paymentDate, paymentMode, transactionRef, notes, idempotencyKey }) {
  if (!USE_MOCK_DATA) {
    return apiRequest(ENDPOINTS.recordPayment, {
      method: "POST",
      body: {
        student_fee_id: feeId,
        amount,
        payment_date: paymentDate,
        payment_mode: paymentMode,
        transaction_ref: transactionRef,
        notes,
        idempotency_key: idempotencyKey,
      },
    });
  }

  // Idempotency guard (prevents double-recording on repeated clicks/retries)
  if (mockStore.usedIdempotencyKeys.has(idempotencyKey)) {
    return { ...mockStore.usedIdempotencyKeys.get(idempotencyKey), idempotentReplay: true };
  }
  const cleanRef = (transactionRef || "").trim();
  if (cleanRef && mockStore.usedTransactionRefs.has(cleanRef)) {
    throw new Error(`Duplicate transaction reference "${cleanRef}" already exists.`);
  }

  const row = mockStore.rows.find((r) => r.id === feeId);
  if (!row) throw new Error("Student fee record not found.");
  const payAmt = roundMoney(amount);
  if (!Number.isFinite(payAmt) || payAmt <= 0) {
    throw new Error("Payment amount must be positive.");
  }
  if (payAmt > row.balanceAmount + 0.001) {
    throw new Error(`Payment amount exceeds remaining balance (₹${row.balanceAmount.toFixed(2)}).`);
  }

  const prevPaid = row.paidAmount;
  const newPaid = roundMoney(prevPaid + payAmt);
  const { balance, status, isOverdue } = deriveStatus(row.totalAmount, newPaid, row.dueDate);

  mockStore.nextRecSeq += 1;
  const recNo = `REC-2026-${String(mockStore.nextRecSeq).padStart(5, "0")}`;
  const payment = {
    id: `pay-${Date.now()}`,
    receiptNumber: recNo,
    studentCode: row.studentId,
    studentName: row.studentName,
    hostelName: row.hostelName,
    roomNumber: row.roomNumber,
    billingPeriod: row.billingPeriodLabel,
    feeAmount: row.totalAmount,
    previouslyPaid: prevPaid,
    amount: payAmt,
    remainingBalance: balance,
    paymentDate,
    paymentMode,
    transactionRef: cleanRef || "CASH-COUNTER",
    notes: notes || "",
    status: "ACTIVE",
    items: row.items,
  };

  row.paidAmount = newPaid;
  row.balanceAmount = balance;
  row.status = status;
  row.isOverdue = isOverdue;
  row.isPartiallyPaid = newPaid > 0 && balance > 0;
  if (balance === 0) {
    row.actionRestricted = false;
    row.restrictionReason = null;
  }
  row.payments = [payment, ...row.payments];
  mockStore.receipts.unshift(payment);
  if (cleanRef) mockStore.usedTransactionRefs.add(cleanRef);
  mockStore.usedIdempotencyKeys.set(idempotencyKey, payment);

  // Deduplicated notification
  mockStore.notifications.unshift({
    id: `n-pay-${recNo}`,
    role: "STUDENT",
    studentId: row.studentId,
    title: `Payment Received — ${recNo}`,
    message: `Payment of ₹${payAmt.toFixed(2)} received for ${row.billingPeriodLabel}. Remaining balance: ₹${balance.toFixed(2)}.`,
    amountDue: balance,
    dueDate: row.dueDate,
    createdAt: paymentDate,
    read: false,
  });

  return payment;
}

export async function reverseMockPayment(feeId, paymentId, reason) {
  if (!USE_MOCK_DATA) {
    return apiRequest(ENDPOINTS.reversePayment(paymentId), {
      method: "POST",
      body: { reason },
    });
  }
  const row = mockStore.rows.find((r) => r.id === feeId);
  if (!row) throw new Error("Fee record not found.");
  const pay = row.payments.find((p) => p.id === paymentId);
  if (!pay || pay.status === "REVERSED") throw new Error("Payment already reversed.");
  pay.status = "REVERSED";
  pay.reversalReason = reason;

  const activePaid = row.payments
    .filter((p) => p.status === "ACTIVE")
    .reduce((s, p) => s + p.amount, 0);
  const { balance, status, isOverdue } = deriveStatus(row.totalAmount, activePaid, row.dueDate);
  row.paidAmount = roundMoney(activePaid);
  row.balanceAmount = balance;
  row.status = status;
  row.isOverdue = isOverdue;
  row.isPartiallyPaid = activePaid > 0 && balance > 0;
  return pay;
}

export async function fetchNotificationsForRole(role, { hostelId = "BLK-A", studentId = "STU-1001" } = {}) {
  if (!USE_MOCK_DATA) {
    return apiRequest(ENDPOINTS.notifications);
  }
  return mockStore.notifications.filter((n) => {
    if (role === "ADMIN") return true;
    if (role === "WARDEN") return n.role === "WARDEN" && n.hostelId === hostelId;
    return n.role === "STUDENT" && n.studentId === studentId;
  });
}

export function getAllMockRowsForReports() {
  return mockStore.rows;
}
