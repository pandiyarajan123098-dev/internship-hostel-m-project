import React, { useState, useEffect, useMemo, useRef } from 'react';
import Sidebar, { COMMON_NAV_ITEMS } from '../components/Sidebar';
import Header from '../components/Header';
import SummaryCard from '../components/SummaryCard';
import QuickActions from '../components/QuickActions';
import FoodChart from '../components/FoodChart';
import Calendar from '../components/Calendar';
import RecentActivities from '../components/RecentActivities';
import FoodItemsCard from '../components/FoodItemsCard';
import MealSchedule from '../components/MealSchedule';
import RoleLogin from '../components/RoleLogin';
import StudentFoodDashboard from '../components/StudentFoodDashboard';
import FeeManagement from './FeeManagement';
import FinancialReports from './FinancialReports';
import {
  DailyMenuModal,
  WeeklyPlannerModal,
  CatalogModal,
  ConfirmDialog,
} from '../components/MenuModal';
import {
  AUTH_STORAGE_KEY,
  SAMPLE_USERS,
  INITIAL_MEAL_TYPES,
  INITIAL_FOOD_ITEMS,
  INITIAL_WEEKLY_EXPENSES,
  INITIAL_ACTIVITIES,
  buildInitialDailyMenus,
  buildInitialWeeklyMenus,
  getTodayIso,
  WEEKDAYS,
} from '../data/foodData';

const STORAGE_KEY = 'codespark_food_management_v1';

const loadInitialState = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // Fallback to initial data
  }
  return {
    mealTypes: INITIAL_MEAL_TYPES,
    foodItems: INITIAL_FOOD_ITEMS,
    dailyMenus: buildInitialDailyMenus(),
    weeklyMenus: buildInitialWeeklyMenus(),
    activities: INITIAL_ACTIVITIES,
    weeklyExpenses: INITIAL_WEEKLY_EXPENSES,
  };
};

const loadInitialUser = () => {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // Fallback to null
  }
  return null;
};

export default function FoodManagement() {
  const [currentUser, setCurrentUser] = useState(loadInitialUser);
  const [state, setState] = useState(loadInitialState);
  const [activeNav, setActiveNav] = useState('food-management');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [selectedDate, setSelectedDate] = useState(getTodayIso);
  const [unreadCount, setUnreadCount] = useState(2);

  // Manager-only Modals
  const [dailyModalOpen, setDailyModalOpen] = useState(false);
  const [dailyModalMealId, setDailyModalMealId] = useState(null);
  const [weeklyModalOpen, setWeeklyModalOpen] = useState(false);
  const [catalogState, setCatalogState] = useState({ open: false, tab: 'items' });
  const [confirmState, setConfirmState] = useState({ open: false, message: '', onConfirm: null });
  const [toasts, setToasts] = useState([]);

  const activitiesRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(currentUser));
      } else {
        localStorage.removeItem(AUTH_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [currentUser]);

  useEffect(() => {
    const handleStorageSync = (e) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          setState(JSON.parse(e.newValue));
        } catch {
          // Ignore malformed JSON
        }
      }
    };
    window.addEventListener('storage', handleStorageSync);
    return () => window.removeEventListener('storage', handleStorageSync);
  }, []);

  const showToast = (message, isError = false) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, isError }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  };

  const requireManager = () => {
    if (currentUser?.role !== 'MANAGER' && currentUser?.role !== 'ADMIN') {
      showToast('Access denied: Manager or Admin role required for this action.', true);
      return false;
    }
    return true;
  };

  const logActivity = (title, tag, status, type = 'updated') => {
    setUnreadCount((c) => c + 1);
    return {
      id: `act-${Date.now()}-${Math.random()}`,
      title,
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      tag,
      status,
      type,
    };
  };

  const foodItemsMap = useMemo(() => {
    const map = {};
    state.foodItems.forEach((item) => {
      map[item.id] = item;
    });
    return map;
  }, [state.foodItems]);

  const scheduledDatesSet = useMemo(() => {
    const set = new Set();
    Object.entries(state.dailyMenus).forEach(([dateKey, meals]) => {
      if (Object.values(meals).some((m) => (m.itemIds || []).length > 0)) {
        set.add(dateKey);
      }
    });
    return set;
  }, [state.dailyMenus]);

  const todayIso = getTodayIso();
  const todaysItemsCount = useMemo(() => {
    const todayPlan = state.dailyMenus[todayIso] || {};
    return Object.values(todayPlan).reduce((acc, slot) => acc + (slot.itemIds?.length || 0), 0);
  }, [state.dailyMenus, todayIso]);

  const weeklyStats = useMemo(() => {
    const totalSlots = WEEKDAYS.length * state.mealTypes.length;
    let publishedSlots = 0;
    let publishedDays = 0;
    WEEKDAYS.forEach((day) => {
      const daySlots = state.weeklyMenus[day] || {};
      let dayHasPub = false;
      state.mealTypes.forEach((mt) => {
        if (daySlots[mt.id]?.status === 'Published') {
          publishedSlots += 1;
          dayHasPub = true;
        }
      });
      if (dayHasPub) publishedDays += 1;
    });
    const pct = totalSlots ? Math.round((publishedSlots / totalSlots) * 100) : 0;
    return { pct, publishedDays };
  }, [state.weeklyMenus, state.mealTypes]);

  const totalFoodExpenses = useMemo(
    () => state.weeklyExpenses.reduce((sum, d) => sum + d.expense, 0),
    [state.weeklyExpenses]
  );

  if (!currentUser) {
    return (
      <RoleLogin
        onLogin={(user) => {
          setCurrentUser(user);
          setActiveNav('food-management');
          setSelectedDate(getTodayIso());
        }}
      />
    );
  }

  const canManageFood = currentUser.role === 'MANAGER' || currentUser.role === 'ADMIN';

  const handleSaveDailyMenu = ({
    menuDate,
    mealTypeId,
    itemIds,
    status,
    notes,
    pendingNewItems = [],
  }) => {
    if (!requireManager()) return;

    const nextFoodItems = [...state.foodItems];
    const nextItemIds = [...itemIds];

    pendingNewItems.forEach((pending, idx) => {
      const newItem = {
        id: `fi-${Date.now()}-${idx}`,
        name: pending.name,
        category: pending.category || 'Veg',
        mealTypeId,
      };
      nextFoodItems.push(newItem);
      nextItemIds.push(newItem.id);
    });

    const mealName = state.mealTypes.find((m) => m.id === mealTypeId)?.name || 'Meal';
    const actTitle =
      status === 'Published'
        ? `${mealName} menu added successfully.`
        : `${mealName} menu saved as draft.`;
    const act = logActivity(actTitle, mealName, status, status === 'Published' ? 'published' : 'updated');

    setState((prev) => ({
      ...prev,
      foodItems: nextFoodItems,
      dailyMenus: {
        ...prev.dailyMenus,
        [menuDate]: {
          ...(prev.dailyMenus[menuDate] || {}),
          [mealTypeId]: { status, itemIds: nextItemIds, notes },
        },
      },
      activities: [act, ...prev.activities],
    }));

    setSelectedDate(menuDate);
    setDailyModalOpen(false);
    showToast(actTitle);
  };

  const handleToggleDailyStatus = (dateIso, mealTypeId, nextStatus) => {
    if (!requireManager()) return;
    const mealName = state.mealTypes.find((m) => m.id === mealTypeId)?.name || 'Meal';
    const act = logActivity(
      `${mealName} menu updated (${nextStatus}).`,
      mealName,
      nextStatus,
      nextStatus === 'Published' ? 'published' : 'updated'
    );

    setState((prev) => ({
      ...prev,
      dailyMenus: {
        ...prev.dailyMenus,
        [dateIso]: {
          ...(prev.dailyMenus[dateIso] || {}),
          [mealTypeId]: {
            ...(prev.dailyMenus[dateIso]?.[mealTypeId] || { itemIds: [] }),
            status: nextStatus,
          },
        },
      },
      activities: [act, ...prev.activities],
    }));
    showToast(`${mealName} menu ${nextStatus.toLowerCase()}.`);
  };

  const handleRemoveDailyItem = (dateIso, mealTypeId, item) => {
    if (!requireManager()) return;
    setConfirmState({
      open: true,
      message: `Remove "${item.name}" from this meal schedule?`,
      onConfirm: () => {
        const mealName = state.mealTypes.find((m) => m.id === mealTypeId)?.name || 'Meal';
        const act = logActivity(`${mealName} items modified.`, mealName, 'Removed', 'deleted');
        setState((prev) => {
          const slot = prev.dailyMenus[dateIso]?.[mealTypeId];
          if (!slot) return prev;
          return {
            ...prev,
            dailyMenus: {
              ...prev.dailyMenus,
              [dateIso]: {
                ...prev.dailyMenus[dateIso],
                [mealTypeId]: {
                  ...slot,
                  itemIds: slot.itemIds.filter((id) => id !== item.id),
                },
              },
            },
            activities: [act, ...prev.activities],
          };
        });
        setConfirmState({ open: false, message: '', onConfirm: null });
        showToast(`Removed "${item.name}".`);
      },
    });
  };

  const handleSaveWeeklySlot = (day, mealTypeId, itemIds, status) => {
    if (!requireManager()) return;
    const mealName = state.mealTypes.find((m) => m.id === mealTypeId)?.name || 'Meal';
    const msg =
      status === 'Published'
        ? `Weekly ${day} ${mealName} menu published.`
        : `Weekly ${day} ${mealName} menu saved.`;
    const act = logActivity(msg, 'Weekly Plan', status, status === 'Published' ? 'published' : 'updated');
    setState((prev) => ({
      ...prev,
      weeklyMenus: {
        ...prev.weeklyMenus,
        [day]: {
          ...(prev.weeklyMenus[day] || {}),
          [mealTypeId]: { status, itemIds },
        },
      },
      activities: [act, ...prev.activities],
    }));
    showToast(msg);
  };

  const handleAddOrUpdateFoodItem = ({ id, name, category, mealTypeId }) => {
    if (!requireManager()) return;
    if (id) {
      const act = logActivity(`Food item "${name}" updated.`, 'Catalog', 'Updated', 'updated');
      setState((prev) => ({
        ...prev,
        foodItems: prev.foodItems.map((fi) =>
          fi.id === id ? { ...fi, name, category, mealTypeId } : fi
        ),
        activities: [act, ...prev.activities],
      }));
      showToast(`Updated "${name}".`);
    } else {
      const newItem = { id: `fi-${Date.now()}`, name, category, mealTypeId };
      const act = logActivity(`Food item "${name}" added.`, 'Catalog', 'Added', 'created');
      setState((prev) => ({
        ...prev,
        foodItems: [...prev.foodItems, newItem],
        activities: [act, ...prev.activities],
      }));
      showToast(`Added "${name}".`);
    }
  };

  const handleDeleteFoodItem = (item) => {
    if (!requireManager()) return;
    setConfirmState({
      open: true,
      message: `Delete "${item.name}" from the food catalog?`,
      onConfirm: () => {
        const act = logActivity(`Food item "${item.name}" deleted.`, 'Catalog', 'Removed', 'deleted');
        setState((prev) => ({
          ...prev,
          foodItems: prev.foodItems.filter((fi) => fi.id !== item.id),
          activities: [act, ...prev.activities],
        }));
        setConfirmState({ open: false, message: '', onConfirm: null });
        showToast(`Deleted "${item.name}".`);
      },
    });
  };

  const handleCreateMealType = ({ name, timeRange }) => {
    if (!requireManager()) return;
    if (state.mealTypes.some((m) => m.name.toLowerCase() === name.toLowerCase())) {
      showToast(`Meal type "${name}" already exists.`, true);
      return;
    }
    const newMeal = { id: `mt-${Date.now()}`, name, timeRange, icon: 'utensils' };
    const act = logActivity(`Meal type "${name}" created.`, name, 'Created', 'created');
    setState((prev) => ({
      ...prev,
      mealTypes: [...prev.mealTypes, newMeal],
      activities: [act, ...prev.activities],
    }));
    showToast(`Created meal type "${name}".`);
  };

  const handleUpdateMealType = ({ id, name, timeRange }) => {
    if (!requireManager()) return;
    const act = logActivity(`Meal type "${name}" updated.`, name, 'Updated', 'updated');
    setState((prev) => ({
      ...prev,
      mealTypes: prev.mealTypes.map((mt) => (mt.id === id ? { ...mt, name, timeRange } : mt)),
      activities: [act, ...prev.activities],
    }));
    showToast(`Updated meal type "${name}".`);
  };

  const handleDeleteMealType = (mt) => {
    if (!requireManager()) return;
    setConfirmState({
      open: true,
      message: `Delete meal type "${mt.name}"?`,
      onConfirm: () => {
        const act = logActivity(`Meal type "${mt.name}" deleted.`, mt.name, 'Removed', 'deleted');
        setState((prev) => ({
          ...prev,
          mealTypes: prev.mealTypes.filter((item) => item.id !== mt.id),
          activities: [act, ...prev.activities],
        }));
        setConfirmState({ open: false, message: '', onConfirm: null });
        showToast(`Deleted meal type "${mt.name}".`);
      },
    });
  };

  const handleResetDemoData = () => {
    if (!requireManager()) return;
    localStorage.removeItem(STORAGE_KEY);
    setState({
      mealTypes: INITIAL_MEAL_TYPES,
      foodItems: INITIAL_FOOD_ITEMS,
      dailyMenus: buildInitialDailyMenus(),
      weeklyMenus: buildInitialWeeklyMenus(),
      activities: INITIAL_ACTIVITIES,
      weeklyExpenses: INITIAL_WEEKLY_EXPENSES,
    });
    setSelectedDate(getTodayIso());
    showToast('Sample Food Management data restored.');
  };

  const handleSelectRole = (nextRole) => {
    const nextUser = SAMPLE_USERS.find((u) => u.role === nextRole);
    if (!nextUser) return;
    setCurrentUser(nextUser);
    setActiveNav('food-management');
    setDailyModalOpen(false);
    setWeeklyModalOpen(false);
    setCatalogState({ open: false, tab: 'items' });
    setSelectedDate(getTodayIso());
    showToast(`Switched to ${nextUser.roleLabel} view.`);
  };

  const currentDateDisplay = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const activeNavObj = COMMON_NAV_ITEMS.find((n) => n.id === activeNav);
  const headerTitle =
    activeNav === 'food-management'
      ? canManageFood
        ? 'Food Management'
        : 'Food Menu'
      : activeNavObj?.label || 'Food Management';
  const headerSubtitle =
    activeNav === 'food-management'
      ? canManageFood
        ? 'Manage daily and weekly hostel meals.'
        : 'Check your hostel meals for today.'
      : activeNav === 'fee-management'
      ? currentUser.role === 'STUDENT'
        ? 'View your personal hostel fees, payment history, and receipts.'
        : currentUser.role === 'MANAGER'
        ? 'Operational fee status and due dates for your assigned hostel.'
        : 'Manage student fee structures, charges, payments, and receipts.'
      : activeNav === 'financial-reports'
      ? 'Income, expenses, net cash position, and pending fee analytics.'
      : 'CodeSpark Smart Hostel Management System';

  const isFoodPage = activeNav === 'food-management';
  const isFeePage = activeNav === 'fee-management';
  const isReportsPage = activeNav === 'financial-reports';

  return (
    <div className="ta-shell">
      <Sidebar
        userRole={currentUser.role}
        activeNav={activeNav}
        onSelectNav={setActiveNav}
        isMobileOpen={mobileSidebarOpen}
        isCollapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      <div className="ta-main">
        <Header
          user={currentUser}
          title={headerTitle}
          subtitle={headerSubtitle}
          currentDateDisplay={currentDateDisplay}
          notifications={state.activities}
          unreadCount={unreadCount}
          onMarkAllRead={() => setUnreadCount(0)}
          onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
          onResetDemoData={handleResetDemoData}
          onSelectRole={handleSelectRole}
          onLogout={() => setCurrentUser(null)}
        />

        <main className="ta-content ta-scrollbar">
          <div className="container-fluid px-0" style={{ maxWidth: '1440px' }}>
            {isFeePage ? (
              <FeeManagement userRole={currentUser.role} onNotify={showToast} />
            ) : isReportsPage ? (
              <FinancialReports userRole={currentUser.role} onNotify={showToast} />
            ) : !isFoodPage ? (
              <div className="ta-card text-center py-5">
                <h2 className="h5 fw-semibold text-dark mb-2">{headerTitle}</h2>
                <p className="text-muted small mb-4">
                  This module is managed separately. Return to Food Management to continue.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveNav('food-management')}
                  className="btn btn-ta-primary px-4 py-2"
                >
                  Back to Food Management
                </button>
              </div>
            ) : canManageFood ? (
              <div className="d-flex flex-column gap-4">
                {/* ROW 1: Unified 4-metric Summary Card (left 8) + 2 Blue Quick Action Cards (right 4) */}
                <div className="row g-4 align-items-stretch">
                  <div className="col-12 col-xl-8">
                    <SummaryCard
                      mealTypesCount={state.mealTypes.length}
                      todaysItemsCount={todaysItemsCount}
                      weeklyStatusPct={weeklyStats.pct}
                      weeklyPublishedDays={weeklyStats.publishedDays}
                      totalFoodExpenses={totalFoodExpenses}
                    />
                  </div>
                  <div className="col-12 col-xl-4">
                    <QuickActions
                      onAddNewMenu={() => {
                        setDailyModalMealId(state.mealTypes[0]?.id || null);
                        setDailyModalOpen(true);
                      }}
                      onOpenWeeklyPlanner={() => setWeeklyModalOpen(true)}
                    />
                  </div>
                </div>

                {/* ROW 2: Chart (left 8) + Calendar (right 4) — Equal Height */}
                <div className="row g-4 align-items-stretch">
                  <div className="col-12 col-xl-8">
                    <FoodChart data={state.weeklyExpenses} />
                  </div>
                  <div className="col-12 col-xl-4">
                    <Calendar
                      selectedDate={selectedDate}
                      onSelectDate={setSelectedDate}
                      scheduledDatesSet={scheduledDatesSet}
                    />
                  </div>
                </div>

                {/* ROW 3: Recent Activities + Food Items Catalog (left 8) | Today's Meal Schedule (right 4) */}
                <div className="row g-4">
                  <div className="col-12 col-xl-8 d-flex flex-column gap-4">
                    <RecentActivities activities={state.activities} sectionRef={activitiesRef} />
                    <FoodItemsCard
                      foodItems={state.foodItems}
                      mealTypes={state.mealTypes}
                      onOpenAddModal={() => setCatalogState({ open: true, tab: 'items' })}
                      onEditItem={() => setCatalogState({ open: true, tab: 'items' })}
                      onDeleteItem={handleDeleteFoodItem}
                    />
                  </div>
                  <div className="col-12 col-xl-4">
                    <MealSchedule
                      selectedDate={selectedDate}
                      mealTypes={state.mealTypes}
                      dailyMenuForDate={state.dailyMenus[selectedDate] || {}}
                      foodItemsMap={foodItemsMap}
                      onResetToday={() => setSelectedDate(getTodayIso())}
                      onOpenCatalog={() => setCatalogState({ open: true, tab: 'items' })}
                      onSelectMealSlot={(mt) => {
                        setDailyModalMealId(mt.id);
                        setDailyModalOpen(true);
                      }}
                    />
                  </div>
                </div>
              </div>
            ) : (
              <StudentFoodDashboard
                mealTypes={state.mealTypes}
                foodItemsMap={foodItemsMap}
                dailyMenus={state.dailyMenus}
                weeklyMenus={state.weeklyMenus}
                selectedDate={selectedDate}
                onSelectDate={setSelectedDate}
              />
            )}
          </div>
        </main>
      </div>

      {canManageFood && (
        <>
          <DailyMenuModal
            isOpen={dailyModalOpen}
            onClose={() => setDailyModalOpen(false)}
            initialDate={selectedDate}
            initialMealTypeId={dailyModalMealId}
            mealTypes={state.mealTypes}
            foodItems={state.foodItems}
            dailyMenus={state.dailyMenus}
            onSaveDailyMenu={handleSaveDailyMenu}
          />

          <WeeklyPlannerModal
            isOpen={weeklyModalOpen}
            onClose={() => setWeeklyModalOpen(false)}
            mealTypes={state.mealTypes}
            foodItems={state.foodItems}
            foodItemsMap={foodItemsMap}
            weeklyMenus={state.weeklyMenus}
            onSaveWeeklySlot={handleSaveWeeklySlot}
          />

          <CatalogModal
            isOpen={catalogState.open}
            onClose={() => setCatalogState({ open: false, tab: 'items' })}
            initialTab={catalogState.tab}
            mealTypes={state.mealTypes}
            foodItems={state.foodItems}
            onAddOrUpdateFoodItem={handleAddOrUpdateFoodItem}
            onDeleteFoodItem={handleDeleteFoodItem}
            onCreateMealType={handleCreateMealType}
            onUpdateMealType={handleUpdateMealType}
            onDeleteMealType={handleDeleteMealType}
          />

          <ConfirmDialog
            isOpen={confirmState.open}
            message={confirmState.message}
            onConfirm={confirmState.onConfirm}
            onCancel={() => setConfirmState({ open: false, message: '', onConfirm: null })}
          />
        </>
      )}

      {/* Toast Notifications */}
      <div
        className="position-fixed bottom-0 end-0 p-4 d-flex flex-column gap-2"
        style={{ zIndex: 1090 }}
        aria-live="polite"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`px-4 py-2 rounded-3 text-white small fw-medium shadow ${
              t.isError ? 'bg-danger' : 'bg-dark'
            }`}
          >
            {t.message}
          </div>
        ))}
      </div>
    </div>
  );
}
