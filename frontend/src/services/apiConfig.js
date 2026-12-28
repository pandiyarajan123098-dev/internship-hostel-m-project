/**
 * Centralized API Configuration for HostelFlow Fee Management & Financial Reports.
 *
 * IMPORTANT:
 * Endpoints below are integration placeholders for the Team Leader's FastAPI backend.
 * Do NOT assume final response schemas — map actual backend JSON fields inside
 * feeService.js and reportService.js when the Team Leader's API contract is published.
 */

export const USE_MOCK_DATA = import.meta.env.VITE_USE_MOCK_DATA !== "false";
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

export const ENDPOINTS = {
  // Fee Management placeholders (update paths to match Team Leader's FastAPI router)
  feeDashboard: "/api/fees/dashboard",
  feeLedger: "/api/fees/ledger",
  feeTypes: "/api/fees/types",
  feeStructures: "/api/fees/structures",
  generateFees: "/api/fees/generate",
  recordPayment: "/api/payments",
  reversePayment: (paymentId) => `/api/payments/${paymentId}/reverse`,
  receiptDetail: (receiptId) => `/api/payments/receipts/${receiptId}`,
  receiptPdf: (receiptId) => `/api/payments/receipts/${receiptId}/pdf`,
  studentLedger: (studentId) => `/api/fees/students/${studentId}/ledger`,
  notifications: "/api/notifications",

  // Financial Reports placeholders
  reportOverview: "/api/reports/overview",
  reportWeekly: "/api/reports/weekly",
  reportMonthly: "/api/reports/monthly",
  reportYearly: "/api/reports/yearly",
  reportExpenseCategories: "/api/reports/expenses-by-category",
  reportPaidPending: "/api/reports/paid-vs-pending",
  reportPendingFees: "/api/reports/pending-fees",
  reportRoomRevenue: "/api/reports/room-revenue",
  reportExport: "/api/reports/export",
  expenses: "/api/expenses",
};

export async function apiRequest(path, options = {}, token = null) {
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };
  const response = await fetch(`${API_BASE_URL}${path}`, {
    credentials: "include",
    ...options,
    headers,
    body: options.body && typeof options.body !== "string" ? JSON.stringify(options.body) : options.body,
  });
  if (!response.ok) {
    const errBody = await response.json().catch(() => ({}));
    throw new Error(errBody.detail || `API request failed (${response.status})`);
  }
  return response.json();
}
