export const AUTH_STORAGE_KEY = 'codespark_auth_user_v1';

export const SAMPLE_USERS = [
  {
    id: 'usr-admin',
    username: 'admin',
    password: 'admin123',
    name: 'Vikram Nair',
    firstName: 'Vikram',
    role: 'ADMIN',
    roleLabel: 'System Admin',
    subtitle: 'Hostel Administrator',
  },
  {
    id: 'usr-manager',
    username: 'manager',
    password: 'manager123',
    name: 'Arjun Mehta',
    firstName: 'Arjun',
    role: 'MANAGER',
    roleLabel: 'Mess Manager',
    subtitle: 'Hostel Mess Manager',
  },
  {
    id: 'usr-student',
    username: 'student',
    password: 'student123',
    name: 'Rahul Verma',
    firstName: 'Rahul',
    role: 'STUDENT',
    roleLabel: 'Student',
    subtitle: 'Hostel Resident • Block A',
  },
];

export const formatDateIso = (dateObj) => {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const getTodayIso = () => formatDateIso(new Date());

export const addDaysIso = (baseIso, offset) => {
  const dt = new Date(`${baseIso}T00:00:00`);
  dt.setDate(dt.getDate() + offset);
  return formatDateIso(dt);
};

export const WEEKDAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

export const SHORT_WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const INITIAL_MEAL_TYPES = [
  { id: 'mt-breakfast', name: 'Breakfast', timeRange: '07:30 AM - 09:00 AM', icon: 'sunrise' },
  { id: 'mt-lunch', name: 'Lunch', timeRange: '12:30 PM - 02:00 PM', icon: 'sun' },
  { id: 'mt-snacks', name: 'Evening Snacks', timeRange: '04:30 PM - 05:30 PM', icon: 'coffee' },
  { id: 'mt-dinner', name: 'Dinner', timeRange: '07:30 PM - 09:00 PM', icon: 'moon' },
];

export const INITIAL_FOOD_ITEMS = [
  { id: 'fi-1', name: 'Idli & Sambar', category: 'Veg', mealTypeId: 'mt-breakfast' },
  { id: 'fi-2', name: 'Masala Dosa', category: 'Veg', mealTypeId: 'mt-breakfast' },
  { id: 'fi-3', name: 'Ven Pongal', category: 'Veg', mealTypeId: 'mt-breakfast' },
  { id: 'fi-4', name: 'Filter Coffee', category: 'Beverage', mealTypeId: 'mt-breakfast' },
  { id: 'fi-5', name: 'Steamed Basmati Rice', category: 'Veg', mealTypeId: 'mt-lunch' },
  { id: 'fi-6', name: 'Dal Tadka', category: 'Veg', mealTypeId: 'mt-lunch' },
  { id: 'fi-7', name: 'Paneer Butter Masala', category: 'Veg', mealTypeId: 'mt-lunch' },
  { id: 'fi-8', name: 'Phulka / Chapati', category: 'Veg', mealTypeId: 'mt-lunch' },
  { id: 'fi-9', name: 'Curd & Pickle', category: 'Veg', mealTypeId: 'mt-lunch' },
  { id: 'fi-10', name: 'Chicken Curry', category: 'Non-Veg', mealTypeId: 'mt-lunch' },
  { id: 'fi-11', name: 'Punjabi Samosa', category: 'Snack', mealTypeId: 'mt-snacks' },
  { id: 'fi-12', name: 'Masala Chai', category: 'Beverage', mealTypeId: 'mt-snacks' },
  { id: 'fi-13', name: 'Onion Pakoda', category: 'Snack', mealTypeId: 'mt-snacks' },
  { id: 'fi-14', name: 'Veg Biryani', category: 'Veg', mealTypeId: 'mt-dinner' },
  { id: 'fi-15', name: 'Boondi Raita', category: 'Veg', mealTypeId: 'mt-dinner' },
  { id: 'fi-16', name: 'Veg Fried Rice', category: 'Veg', mealTypeId: 'mt-dinner' },
  { id: 'fi-17', name: 'Gobi Manchurian', category: 'Veg', mealTypeId: 'mt-dinner' },
  { id: 'fi-18', name: 'Gulab Jamun', category: 'Dessert', mealTypeId: 'mt-dinner' },
];

export const buildInitialDailyMenus = () => {
  const today = getTodayIso();
  return {
    [today]: {
      'mt-breakfast': { status: 'Published', itemIds: ['fi-1', 'fi-2', 'fi-4'], notes: 'Fresh coconut chutney included' },
      'mt-lunch': { status: 'Published', itemIds: ['fi-5', 'fi-6', 'fi-7', 'fi-8', 'fi-9'], notes: 'Regular hostel lunch' },
      'mt-snacks': { status: 'Draft', itemIds: ['fi-11', 'fi-12'], notes: '' },
      'mt-dinner': { status: 'Published', itemIds: ['fi-14', 'fi-15', 'fi-8', 'fi-18'], notes: 'Special dinner dessert' },
    },
    [addDaysIso(today, -1)]: {
      'mt-breakfast': { status: 'Published', itemIds: ['fi-3', 'fi-4'], notes: '' },
      'mt-lunch': { status: 'Published', itemIds: ['fi-5', 'fi-6', 'fi-8'], notes: '' },
      'mt-dinner': { status: 'Published', itemIds: ['fi-16', 'fi-17'], notes: '' },
    },
    [addDaysIso(today, 1)]: {
      'mt-breakfast': { status: 'Published', itemIds: ['fi-1', 'fi-4'], notes: '' },
      'mt-lunch': { status: 'Draft', itemIds: ['fi-5', 'fi-10', 'fi-8'], notes: '' },
      'mt-snacks': { status: 'Draft', itemIds: ['fi-13', 'fi-12'], notes: '' },
    },
    [addDaysIso(today, 2)]: {
      'mt-breakfast': { status: 'Draft', itemIds: ['fi-2', 'fi-4'], notes: '' },
      'mt-dinner': { status: 'Draft', itemIds: ['fi-14', 'fi-15'], notes: '' },
    },
  };
};

export const buildInitialWeeklyMenus = () => {
  const plan = {};
  WEEKDAYS.forEach((day, idx) => {
    plan[day] = {
      'mt-breakfast': { status: idx < 6 ? 'Published' : 'Draft', itemIds: ['fi-1', 'fi-4'] },
      'mt-lunch': { status: idx < 6 ? 'Published' : 'Draft', itemIds: ['fi-5', 'fi-6', 'fi-8', 'fi-9'] },
      'mt-snacks': { status: idx < 5 ? 'Published' : 'Draft', itemIds: ['fi-11', 'fi-12'] },
      'mt-dinner': { status: idx < 6 ? 'Published' : 'Draft', itemIds: ['fi-14', 'fi-15'] },
    };
  });
  return plan;
};

export const INITIAL_WEEKLY_EXPENSES = [
  { day: 'Monday', shortDay: 'Mon', expense: 3450, itemsCount: 14 },
  { day: 'Tuesday', shortDay: 'Tue', expense: 4820, itemsCount: 16 },
  { day: 'Wednesday', shortDay: 'Wed', expense: 2950, itemsCount: 13 },
  { day: 'Thursday', shortDay: 'Thu', expense: 4100, itemsCount: 15 },
  { day: 'Friday', shortDay: 'Fri', expense: 5250, itemsCount: 18 },
  { day: 'Saturday', shortDay: 'Sat', expense: 4600, itemsCount: 17 },
  { day: 'Sunday', shortDay: 'Sun', expense: 3180, itemsCount: 14 },
];

export const INITIAL_ACTIVITIES = [
  {
    id: 'act-1',
    title: 'Breakfast menu updated.',
    time: 'Just now',
    tag: 'Breakfast',
    status: 'Updated',
    type: 'updated',
  },
  {
    id: 'act-2',
    title: 'Lunch menu published.',
    time: '15 mins ago',
    tag: 'Lunch',
    status: 'Published',
    type: 'published',
  },
  {
    id: 'act-3',
    title: 'Dinner items added.',
    time: '1 hour ago',
    tag: 'Dinner',
    status: 'Added',
    type: 'created',
  },
  {
    id: 'act-4',
    title: 'Weekly menu updated.',
    time: 'Today, 08:30 AM',
    tag: 'Weekly Plan',
    status: 'Updated',
    type: 'updated',
  },
  {
    id: 'act-5',
    title: 'Food expense recorded.',
    time: 'Yesterday, 06:15 PM',
    tag: 'Expense Mgmt',
    status: 'Synced',
    type: 'expense',
  },
];
