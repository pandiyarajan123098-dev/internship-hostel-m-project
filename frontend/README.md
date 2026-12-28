# HostelFlow — Fee Management & Financial Reports (React Modules)

Isolated React frontend modules built with **React 18 + Tailwind CSS + Lucide React + Recharts** following the HostelFlow / Flowboard design system.

## Scope
Only two modules are implemented here:
1. **Fee Management** (`src/pages/FeeManagementPage.jsx`) — Admin, Warden (hostel-scoped), and Student (private) views.
2. **Financial Reports** (`src/pages/FinancialReportsPage.jsx`) — Admin-only financial analytics dashboard.

Teammate modules (Login, Main Dashboard, Food, Rooms, Students) are untouched.

## Local Setup (requires Node.js 18+)
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Production build:
```bash
npm run build
```

## Connecting to the Team Leader's FastAPI Backend
1. Set `VITE_USE_MOCK_DATA=false` and `VITE_API_BASE_URL` in `.env`.
2. Update endpoint paths inside `src/services/apiConfig.js` to match the Team Leader's actual FastAPI routes.
3. Map the actual FastAPI JSON response schemas inside `src/services/feeService.js` and `src/services/reportService.js`.
4. All temporary mock data lives strictly in `src/data/mockFees.js` and `src/data/mockReports.js` and is never imported directly by UI components.
5. Pass your app's authenticated `role`, `assignedHostelId`, and `studentCode` props when mounting `FeeManagementPage` and `FinancialReportsPage` inside the main router.
