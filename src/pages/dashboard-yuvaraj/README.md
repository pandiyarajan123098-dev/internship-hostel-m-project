# Hostel Management System — Role-Based Dashboards (`dashboard-yuvaraj/`)

Independent, reusable implementation of the **Admin**, **Manager**, and **Student** dashboards built to match the master CodeSpark Hostel Management System visual design.

## Folder Structure

```text
dashboard-yuvaraj/
├── shared/
│   ├── Dashboard.css           # Master design tokens, layout, sidebar, header, cards & responsive rules
│   ├── navigationConfig.js     # Role-based navigation items & access control (ROLES, getNavItemsForRole)
│   ├── Sidebar.jsx             # Reusable white sidebar with CodeSpark branding & collapse toggle
│   ├── Header.jsx              # Reusable header with title, date pill, notifications popover & profile dropdown
│   ├── DashboardLayout.jsx     # Responsive app shell (desktop, tablet, mobile drawer)
│   ├── StatCard.jsx            # Reusable rounded stat card with tinted icon, trend & subtle corner wave
│   └── SectionCard.jsx         # Reusable rounded section card with header icon & optional action link
├── admin/
│   ├── AdminDashboard.jsx
│   ├── AdminDashboard.css
│   └── components/
│       ├── FeeOverviewCard.jsx
│       ├── MonthlyExpensesCard.jsx
│       ├── PendingComplaintsCard.jsx
│       └── FoodOverviewCard.jsx
├── manager/
│   ├── ManagerDashboard.jsx
│   ├── ManagerDashboard.css
│   └── components/
│       ├── QuickActionsBar.jsx
│       ├── OperationsOverview.jsx
│       └── DailyTrackingCards.jsx
├── student/
│   ├── StudentDashboard.jsx
│   ├── StudentDashboard.css
│   └── components/
│       ├── RoomDetailsCard.jsx
│       ├── StudentFeeCard.jsx
│       ├── StudentFoodCard.jsx
│       ├── StudentComplaintsCard.jsx
│       └── StudentNotificationsCard.jsx
├── RoleDashboardDemo.jsx       # Optional role-switcher preview wrapper
└── README.md
```

## Role Capabilities

1. **Admin (`AdminDashboard.jsx`)**: Full hostel overview — 4 KPI cards (`Total Students: 248`, `Total Rooms: 120`, `Occupied Beds: 96`, `Vacant Beds: 24`), `Fee Overview` doughnut (`72%`, `₹1,44,000` / `₹56,000`), `Monthly Expenses` area/line chart (Jul–Dec), `Pending Complaints` (`3`, `Needs Attention`), and `Food Management Overview` (`320` meals served, `Rice, Sambar, Vegetable`, `On Track`).
2. **Manager (`ManagerDashboard.jsx`)**: Daily operations — 4 operational KPIs (`Total Students`, `Today's Check-ins`, `Available Beds`, `Pending Complaints`), quick actions (`Add Student`, `Allocate Room`, `Record Payment`, `Review Complaints`), recent registrations, check-in/check-out logs, block-wise room allocation, fee payment tracking, pending complaints, visitor overview, and food overview.
3. **Student (`StudentDashboard.jsx`)**: Personalized view — 4 personal KPIs (`My Room Number`, `My Bed Number`, `My Fee Balance`, `My Attendance`), `My Room Details` (with roommates), `My Fee Overview`, `Today's Food Overview` (Breakfast/Lunch/Dinner), interactive `My Complaints` submission/list, and `Notifications & Notices`.

## Integration (When Ready)

All files are self-contained inside `dashboard-yuvaraj/` using the project's existing dependencies (`react`, `lucide-react`, `recharts`). No files in `src/` or root configuration were modified.

To preview or integrate later, import any dashboard directly in `src/App.jsx`:

```jsx
import RoleDashboardDemo from '../dashboard-yuvaraj/RoleDashboardDemo';
// or import AdminDashboard / ManagerDashboard / StudentDashboard individually
```
