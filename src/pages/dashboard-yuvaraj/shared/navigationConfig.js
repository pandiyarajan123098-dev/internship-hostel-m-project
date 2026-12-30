/**
 * Role-based navigation configuration for the Hostel Management System.
 * Keeps the 10-item sidebar structure consistent while enforcing role-based access.
 */

export const ROLES = {
  ADMIN: 'admin',
  MANAGER: 'manager',
  STUDENT: 'student',
};

export const ALL_NAV_ITEMS = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: 'LayoutGrid',
    roles: [ROLES.ADMIN, ROLES.MANAGER, ROLES.STUDENT],
  },
  {
    id: 'students',
    label: 'Student Management',
    icon: 'Users',
    roles: [ROLES.ADMIN, ROLES.MANAGER],
  },
  {
    id: 'rooms',
    label: 'Room & Bed Management',
    icon: 'BedDouble',
    roles: [ROLES.ADMIN, ROLES.MANAGER, ROLES.STUDENT],
    roleLabel: {
      [ROLES.STUDENT]: 'My Room & Bed',
    },
  },
  {
    id: 'fees',
    label: 'Fee Management',
    icon: 'CreditCard',
    roles: [ROLES.ADMIN, ROLES.MANAGER, ROLES.STUDENT],
    roleLabel: {
      [ROLES.STUDENT]: 'My Fees',
    },
  },
  {
    id: 'expenses',
    label: 'Expense Management',
    icon: 'Receipt',
    roles: [ROLES.ADMIN],
  },
  {
    id: 'complaints',
    label: 'Complaint Management',
    icon: 'AlertCircle',
    roles: [ROLES.ADMIN, ROLES.MANAGER, ROLES.STUDENT],
    roleLabel: {
      [ROLES.STUDENT]: 'My Complaints',
    },
  },
  {
    id: 'food',
    label: 'Food Management',
    icon: 'Utensils',
    roles: [ROLES.ADMIN, ROLES.MANAGER, ROLES.STUDENT],
    roleLabel: {
      [ROLES.STUDENT]: 'Food Menu',
    },
  },
  {
    id: 'visitors',
    label: 'Visitor Management',
    icon: 'UserCheck',
    roles: [ROLES.ADMIN, ROLES.MANAGER],
  },
  {
    id: 'notifications',
    label: 'Notifications',
    icon: 'Bell',
    roles: [ROLES.ADMIN, ROLES.MANAGER, ROLES.STUDENT],
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: 'Settings',
    roles: [ROLES.ADMIN, ROLES.MANAGER, ROLES.STUDENT],
  },
];

export function getNavItemsForRole(role) {
  return ALL_NAV_ITEMS.filter((item) => item.roles.includes(role)).map((item) => ({
    ...item,
    displayLabel: item.roleLabel?.[role] || item.label,
  }));
}
