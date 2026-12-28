/**
 * Financial Reports Service Layer
 * Cleanly separates reporting & expense logic from React UI components.
 * Uses isolated mock data until Team Leader connects live FastAPI report endpoints.
 */

import {
  EXPENSE_CATEGORIES,
  INITIAL_EXPENSES,
  MOCK_MONTHLY_SERIES_2026,
  MOCK_ROOM_OCCUPANCY,
  MOCK_WEEKLY_SERIES,
  MOCK_YOY_PREVIOUS,
} from "../data/mockReports.js";
import { roundMoney } from "../utils/format.js";
import { apiRequest, ENDPOINTS, USE_MOCK_DATA } from "./apiConfig.js";
import { getAllMockRowsForReports } from "./feeService.js";

const expenseStore = [...INITIAL_EXPENSES];

export function getExpenseCategoriesList() {
  return EXPENSE_CATEGORIES;
}

export async function fetchFinancialReportBundle({ mode = "monthly", hostelId = "" } = {}) {
  if (!USE_MOCK_DATA) {
    const [overview, series, categories, paidPending, roomRev] = await Promise.all([
      apiRequest(`${ENDPOINTS.reportOverview}?hostel_id=${hostelId}`),
      apiRequest(
        mode === "weekly"
          ? ENDPOINTS.reportWeekly
          : mode === "yearly"
          ? ENDPOINTS.reportYearly
          : ENDPOINTS.reportMonthly
      ),
      apiRequest(ENDPOINTS.reportExpenseCategories),
      apiRequest(ENDPOINTS.reportPaidPending),
      apiRequest(ENDPOINTS.reportRoomRevenue),
    ]);
    return { overview, series, categories, paidPending, roomRev };
  }

  const feeRows = getAllMockRowsForReports().filter((r) => !hostelId || r.hostelId === hostelId);
  const scale = hostelId ? 0.34 : 1;

  // Dynamic figures from live mock fee ledger (never count unpaid fees as collected revenue!)
  const totalAssigned = roundMoney(feeRows.reduce((s, r) => s + r.totalAmount, 0));
  const actualCollected = roundMoney(feeRows.reduce((s, r) => s + r.paidAmount, 0));
  const outstanding = roundMoney(feeRows.reduce((s, r) => s + r.balanceAmount, 0));
  const overdueStudents = feeRows.filter((r) => r.isOverdue).length;
  const studentsWhoPaid = feeRows.filter((r) => r.paidAmount > 0).length;

  const activeExpenses = expenseStore.filter(
    (e) => e.status === "ACTIVE" && (!hostelId || !e.hostelId || e.hostelId === hostelId)
  );
  const monthExpenseTotal = roundMoney(activeExpenses.reduce((s, e) => s + e.amount, 0));

  let series = [];
  let periodRevenue = actualCollected;
  let periodExpense = monthExpenseTotal;
  let yoy = null;

  if (mode === "weekly") {
    series = MOCK_WEEKLY_SERIES.map((d) => ({
      ...d,
      income: roundMoney(d.income * scale),
      expenses: roundMoney(d.expenses * scale),
      net: roundMoney((d.income - d.expenses) * scale),
    }));
    periodRevenue = roundMoney(series.reduce((s, d) => s + d.income, 0));
    periodExpense = roundMoney(series.reduce((s, d) => s + d.expenses, 0));
  } else if (mode === "yearly") {
    series = MOCK_MONTHLY_SERIES_2026.map((d) => ({
      ...d,
      income: roundMoney(d.income * scale),
      expenses: roundMoney(d.expenses * scale),
      net: roundMoney((d.income - d.expenses) * scale),
    }));
    periodRevenue = roundMoney(series.reduce((s, d) => s + d.income, 0));
    periodExpense = roundMoney(series.reduce((s, d) => s + d.expenses, 0));
    const prevCol = roundMoney(MOCK_YOY_PREVIOUS.collected * scale);
    yoy = {
      previousYear: MOCK_YOY_PREVIOUS.year,
      previousCollected: prevCol,
      previousExpenses: roundMoney(MOCK_YOY_PREVIOUS.expenses * scale),
      growthPct: prevCol > 0 ? Number((((periodRevenue - prevCol) / prevCol) * 100).toFixed(1)) : 0,
    };
  } else {
    series = MOCK_MONTHLY_SERIES_2026.map((d, idx) => {
      const inc = idx === 11 ? actualCollected : roundMoney(d.income * scale);
      const exp = idx === 11 ? monthExpenseTotal : roundMoney(d.expenses * scale);
      return { ...d, income: inc, expenses: exp, net: roundMoney(inc - exp) };
    });
  }

  const netIncome = roundMoney(periodRevenue - periodExpense);
  const collectionPct = totalAssigned ? Number(((actualCollected / totalAssigned) * 100).toFixed(1)) : 0;

  // Expense category breakdown from active expenses
  const catMap = new Map();
  for (const e of activeExpenses) {
    catMap.set(e.category, (catMap.get(e.category) || 0) + e.amount);
  }
  const catTotal = Math.max(1, monthExpenseTotal);
  const categories = Array.from(catMap.entries())
    .map(([category, amount]) => ({
      category,
      amount: roundMoney(amount),
      percentage: Math.round((amount / catTotal) * 100),
    }))
    .sort((a, b) => b.amount - a.amount);

  // Paid vs Pending amount comparison
  const partialDue = roundMoney(
    feeRows.filter((r) => r.paidAmount > 0 && r.balanceAmount > 0).reduce((s, r) => s + r.balanceAmount, 0)
  );
  const unpaidDue = roundMoney(
    feeRows.filter((r) => r.paidAmount === 0 && r.balanceAmount > 0).reduce((s, r) => s + r.balanceAmount, 0)
  );
  const overdueDue = roundMoney(
    feeRows.filter((r) => r.isOverdue).reduce((s, r) => s + r.balanceAmount, 0)
  );

  return {
    overview: {
      totalRevenue: periodRevenue,
      totalFeesAssigned: totalAssigned,
      outstandingFees: outstanding,
      totalExpenses: periodExpense,
      netIncome,
      collectionPct,
      overdueStudents,
      studentsWhoPaid,
      expenseTransactions: activeExpenses.length,
      revenueGrowthPct: mode === "yearly" ? yoy.growthPct : 8.4,
    },
    series,
    yoy,
    categories,
    paidPending: [
      { label: "Collected", amount: actualCollected, fill: "#16A34A" },
      { label: "Partial Due", amount: partialDue, fill: "#D97706" },
      { label: "Unpaid Due", amount: unpaidDue, fill: "#1A73E8" },
      { label: "Overdue", amount: overdueDue, fill: "#DC2626" },
    ],
    roomRev: {
      ...MOCK_ROOM_OCCUPANCY,
      breakdown: MOCK_ROOM_OCCUPANCY.breakdown.map((b) => ({
        ...b,
        revenue: roundMoney(b.revenue * scale),
      })),
    },
  };
}

export async function fetchPendingFeeReport({ search = "", status = "", hostelId = "", page = 1, pageSize = 8 } = {}) {
  if (!USE_MOCK_DATA) {
    const qs = new URLSearchParams({ search, status, hostel_id: hostelId, page, page_size: pageSize });
    return apiRequest(`${ENDPOINTS.reportPendingFees}?${qs.toString()}`);
  }
  const q = search.trim().toLowerCase();
  const filtered = getAllMockRowsForReports()
    .filter((r) => {
      if (r.balanceAmount <= 0) return false;
      if (hostelId && r.hostelId !== hostelId) return false;
      if (status === "OVERDUE" && !r.isOverdue) return false;
      if (status === "PARTIALLY_PAID" && !(r.paidAmount > 0)) return false;
      if (status === "PENDING" && !(r.paidAmount === 0 && !r.isOverdue)) return false;
      if (q) {
        return (
          r.studentName.toLowerCase().includes(q) ||
          r.studentId.toLowerCase().includes(q) ||
          r.roomNumber.toLowerCase().includes(q)
        );
      }
      return true;
    })
    .sort((a, b) => b.balanceAmount - a.balanceAmount);

  const totalPendingAmount = roundMoney(filtered.reduce((s, r) => s + r.balanceAmount, 0));
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize;

  return {
    items: filtered.slice(start, start + pageSize),
    total: filtered.length,
    totalPendingAmount,
    page: safePage,
    totalPages,
  };
}

export async function fetchExpenses() {
  if (!USE_MOCK_DATA) return apiRequest(ENDPOINTS.expenses);
  return [...expenseStore];
}

export async function addExpense(payload) {
  if (!USE_MOCK_DATA) return apiRequest(ENDPOINTS.expenses, { method: "POST", body: payload });
  const created = {
    id: `exp-${Date.now()}`,
    ...payload,
    amount: roundMoney(payload.amount),
    status: "ACTIVE",
  };
  expenseStore.unshift(created);
  return created;
}

export async function reverseExpense(id, reason) {
  if (!USE_MOCK_DATA) return apiRequest(`${ENDPOINTS.expenses}/${id}/reverse`, { method: "POST", body: { reason } });
  const item = expenseStore.find((e) => e.id === id);
  if (item) {
    item.status = "REVERSED";
    item.reversalReason = reason;
  }
  return item;
}
