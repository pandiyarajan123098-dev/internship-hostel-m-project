import React, { useState, useEffect } from 'react';
import { X, Pencil, Trash2, AlertTriangle } from 'lucide-react';
import { WEEKDAYS } from '../data/foodData';

export function DailyMenuModal({
  isOpen,
  onClose,
  initialDate,
  initialMealTypeId,
  mealTypes,
  foodItems,
  dailyMenus,
  onSaveDailyMenu,
}) {
  const [menuDate, setMenuDate] = useState(initialDate);
  const [mealTypeId, setMealTypeId] = useState(initialMealTypeId || mealTypes[0]?.id || '');
  const [selectedIds, setSelectedIds] = useState([]);
  const [notes, setNotes] = useState('');
  const [newItemName, setNewItemName] = useState('');
  const [newItemCategory, setNewItemCategory] = useState('Veg');
  const [pendingNewItems, setPendingNewItems] = useState([]);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setMenuDate(initialDate);
    const mtId = initialMealTypeId || mealTypes[0]?.id || '';
    setMealTypeId(mtId);
    const existing = dailyMenus[initialDate]?.[mtId];
    setSelectedIds(existing?.itemIds || []);
    setNotes(existing?.notes || '');
    setNewItemName('');
    setPendingNewItems([]);
    setFormError('');
  }, [isOpen, initialDate, initialMealTypeId, mealTypes, dailyMenus]);

  const handleMealOrDateChange = (nextDate, nextMealId) => {
    setMenuDate(nextDate);
    setMealTypeId(nextMealId);
    const existing = dailyMenus[nextDate]?.[nextMealId];
    setSelectedIds(existing?.itemIds || []);
    setNotes(existing?.notes || '');
    setFormError('');
  };

  const toggleItem = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    setFormError('');
  };

  const handleQueueNewItem = () => {
    const trimmed = newItemName.trim();
    if (!trimmed) {
      setFormError('Please enter a food item name.');
      return;
    }
    setPendingNewItems((prev) => [...prev, { name: trimmed, category: newItemCategory }]);
    setNewItemName('');
    setFormError('');
  };

  const handleSaveWithStatus = (status) => {
    if (!menuDate || !mealTypeId) {
      setFormError('Please select both date and meal type.');
      return;
    }
    const extraFromInput = newItemName.trim()
      ? [{ name: newItemName.trim(), category: newItemCategory }]
      : [];
    const allPending = [...pendingNewItems, ...extraFromInput];
    if (selectedIds.length === 0 && allPending.length === 0) {
      setFormError('Please select or enter at least one food item.');
      return;
    }
    onSaveDailyMenu({
      menuDate,
      mealTypeId,
      itemIds: selectedIds,
      status,
      notes,
      pendingNewItems: allPending,
    });
  };

  if (!isOpen) return null;

  return (
    <div className="ta-modal-backdrop" onClick={onClose}>
      <div className="ta-modal-dialog" style={{ maxWidth: '680px' }} onClick={(e) => e.stopPropagation()}>
        <div className="d-flex align-items-start justify-content-between border-bottom px-4 py-3">
          <div>
            <h3 className="h6 fw-semibold text-dark mb-0">Add / Update Daily Menu</h3>
            <p className="text-muted small mb-0">Assign food items to a specific date and meal type.</p>
          </div>
          <button type="button" onClick={onClose} className="btn btn-sm btn-light" aria-label="Close">
            <X size={17} />
          </button>
        </div>

        <div className="ta-scrollbar flex-grow-1 overflow-auto p-4">
          {formError && <div className="alert alert-danger py-2 small">{formError}</div>}

          <div className="row g-3 mb-3">
            <div className="col-sm-4">
              <label className="form-label small fw-medium text-secondary">Select Date</label>
              <input
                type="date"
                className="form-control form-control-sm"
                value={menuDate}
                onChange={(e) => handleMealOrDateChange(e.target.value, mealTypeId)}
              />
            </div>
            <div className="col-sm-4">
              <label className="form-label small fw-medium text-secondary">Select Meal Type</label>
              <select
                className="form-select form-select-sm"
                value={mealTypeId}
                onChange={(e) => handleMealOrDateChange(menuDate, e.target.value)}
              >
                {mealTypes.map((mt) => (
                  <option key={mt.id} value={mt.id}>
                    {mt.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-sm-4">
              <label className="form-label small fw-medium text-secondary">Description (Optional)</label>
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="e.g., Fresh chutney included"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          </div>

          <label className="form-label small fw-medium text-secondary">Add Food Item</label>
          <div className="row g-2 mb-3">
            <div className="col-sm-6">
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Enter food item name..."
                value={newItemName}
                onChange={(e) => setNewItemName(e.target.value)}
              />
            </div>
            <div className="col-sm-3">
              <select
                className="form-select form-select-sm"
                value={newItemCategory}
                onChange={(e) => setNewItemCategory(e.target.value)}
              >
                <option value="Veg">Veg</option>
                <option value="Non-Veg">Non-Veg</option>
                <option value="Beverage">Beverage</option>
                <option value="Snack">Snack</option>
                <option value="Dessert">Dessert</option>
              </select>
            </div>
            <div className="col-sm-3 d-grid">
              <button type="button" onClick={handleQueueNewItem} className="btn btn-sm btn-ta-outline">
                + Add Item
              </button>
            </div>
          </div>

          {pendingNewItems.length > 0 && (
            <div className="d-flex flex-wrap gap-1 mb-3">
              {pendingNewItems.map((it, idx) => (
                <span key={`${it.name}-${idx}`} className="ta-pill ta-pill-brand">
                  {it.name} ({it.category})
                </span>
              ))}
            </div>
          )}

          <label className="form-label small fw-medium text-secondary">
            Existing Food Items ({selectedIds.length} selected)
          </label>
          <div
            className="ta-scrollbar border rounded-3 bg-light p-3"
            style={{ maxHeight: '210px', overflowY: 'auto' }}
          >
            <div className="row g-2">
              {foodItems.map((fi) => (
                <div key={fi.id} className="col-sm-6">
                  <label className="d-flex align-items-center gap-2 bg-white border rounded-2 px-3 py-2 small mb-0" style={{ cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      className="form-check-input mt-0"
                      checked={selectedIds.includes(fi.id)}
                      onChange={() => toggleItem(fi.id)}
                    />
                    <span className="text-truncate flex-grow-1">{fi.name}</span>
                    <span className="ta-pill ta-pill-neutral">{fi.category}</span>
                  </label>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="d-flex flex-wrap justify-content-end gap-2 border-top px-4 py-3">
          <button type="button" onClick={onClose} className="btn btn-sm btn-ta-outline px-3">
            Cancel
          </button>
          <button
            type="button"
            onClick={() => handleSaveWithStatus('Draft')}
            className="btn btn-sm btn-ta-outline px-3"
          >
            Save as Draft
          </button>
          <button
            type="button"
            onClick={() => handleSaveWithStatus('Published')}
            className="btn btn-sm btn-ta-primary px-3"
          >
            Save &amp; Publish
          </button>
        </div>
      </div>
    </div>
  );
}

export function MealDetailModal({
  isOpen,
  onClose,
  selectedDate,
  mealType,
  slot,
  foodItemsMap,
  onEditMenu,
  onToggleStatus,
  onRemoveItem,
}) {
  if (!isOpen || !mealType) return null;
  const items = (slot?.itemIds || []).map((id) => foodItemsMap[id]).filter(Boolean);
  const status = slot ? slot.status : 'Not Planned';

  return (
    <div className="ta-modal-backdrop" onClick={onClose}>
      <div className="ta-modal-dialog" style={{ maxWidth: '460px' }} onClick={(e) => e.stopPropagation()}>
        <div className="d-flex align-items-start justify-content-between border-bottom px-4 py-3">
          <div>
            <h3 className="h6 fw-semibold text-dark mb-0">{mealType.name} Menu</h3>
            <p className="text-muted small mb-0">
              {selectedDate} • {mealType.timeRange} • {status}
            </p>
          </div>
          <button type="button" onClick={onClose} className="btn btn-sm btn-light" aria-label="Close">
            <X size={17} />
          </button>
        </div>

        <div className="ta-scrollbar flex-grow-1 overflow-auto p-4">
          {items.length === 0 ? (
            <p className="text-center text-muted small py-4 mb-0">
              No food items scheduled for {mealType.name} on {selectedDate}.
            </p>
          ) : (
            <div className="d-flex flex-column gap-2">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="d-flex align-items-center justify-content-between border rounded-3 bg-light px-3 py-2"
                >
                  <div>
                    <div className="small fw-medium text-dark">{item.name}</div>
                    <span className="ta-pill ta-pill-neutral">{item.category}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveItem(selectedDate, mealType.id, item)}
                    className="btn btn-sm btn-light text-danger p-1"
                    title="Remove item"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="d-flex align-items-center justify-content-between border-top px-4 py-3">
          <button
            type="button"
            onClick={() => onEditMenu(mealType.id)}
            className="btn btn-sm btn-ta-outline d-inline-flex align-items-center gap-1"
          >
            <Pencil size={13} /> Edit Items
          </button>
          <div className="d-flex gap-2">
            {slot && (
              <button
                type="button"
                onClick={() =>
                  onToggleStatus(selectedDate, mealType.id, status === 'Published' ? 'Draft' : 'Published')
                }
                className={`btn btn-sm ${status === 'Published' ? 'btn-ta-outline' : 'btn-success'}`}
              >
                {status === 'Published' ? 'Move to Draft' : 'Publish Menu'}
              </button>
            )}
            <button type="button" onClick={onClose} className="btn btn-sm btn-ta-outline">
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function WeeklyPlannerModal({
  isOpen,
  onClose,
  mealTypes,
  foodItems,
  foodItemsMap,
  weeklyMenus,
  onSaveWeeklySlot,
}) {
  const [editingSlot, setEditingSlot] = useState(null);
  const [selectedIds, setSelectedIds] = useState([]);
  const [slotStatus, setSlotStatus] = useState('Draft');
  const [mobileDay, setMobileDay] = useState(WEEKDAYS[0]);

  if (!isOpen) return null;

  const openEditor = (day, mealType) => {
    const existing = weeklyMenus[day]?.[mealType.id];
    setEditingSlot({ day, mealType });
    setSelectedIds(existing?.itemIds || []);
    setSlotStatus(existing?.status || 'Draft');
  };

  const toggleItem = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <div className="ta-modal-backdrop" onClick={onClose}>
      <div className="ta-modal-dialog" style={{ maxWidth: '1180px' }} onClick={(e) => e.stopPropagation()}>
        <div className="d-flex align-items-start justify-content-between border-bottom px-4 py-3">
          <div>
            <h3 className="h6 fw-semibold text-dark mb-0">Weekly Menu Planner</h3>
            <p className="text-muted small mb-0">Manage meals for each day of the week.</p>
          </div>
          <button type="button" onClick={onClose} className="btn btn-sm btn-light" aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="ta-scrollbar flex-grow-1 overflow-auto p-4">
          {/* Desktop & Tablet Table */}
          <div className="d-none d-md-block ta-table-wrap">
            <table className="table ta-table" style={{ minWidth: '740px' }}>
              <thead>
                <tr>
                  <th style={{ width: '124px' }}>Day</th>
                  {mealTypes.map((mt) => (
                    <th key={mt.id}>{mt.name}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {WEEKDAYS.map((day) => (
                  <tr key={day}>
                    <td className="fw-semibold text-dark bg-light">{day}</td>
                    {mealTypes.map((mt) => {
                      const slot = weeklyMenus[day]?.[mt.id];
                      const items = (slot?.itemIds || []).map((id) => foodItemsMap[id]?.name).filter(Boolean);
                      const status = slot?.status || 'Draft';
                      return (
                        <td
                          key={mt.id}
                          onClick={() => openEditor(day, mt)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && openEditor(day, mt)}
                          className="ta-weekly-cell"
                        >
                          <div className="d-flex align-items-center justify-content-between gap-2 mb-1">
                            <span className="fw-semibold text-dark" style={{ fontSize: '0.78rem' }}>
                              {items.length} items
                            </span>
                            <span className={`ta-pill ${status === 'Published' ? 'ta-pill-success' : 'ta-pill-warning'}`}>
                              {status}
                            </span>
                          </div>
                          <div className="text-muted" style={{ fontSize: '0.78rem', lineHeight: 1.45 }}>
                            {items.length ? items.join(', ') : 'Click to assign'}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Day Selector + Stacked Meals */}
          <div className="d-md-none">
            <div className="d-flex gap-1 overflow-auto pb-2 mb-2">
              {WEEKDAYS.map((day) => (
                <button
                  key={day}
                  type="button"
                  onClick={() => setMobileDay(day)}
                  className={`btn btn-sm flex-shrink-0 ${
                    mobileDay === day ? 'btn-ta-primary' : 'btn-ta-outline'
                  }`}
                >
                  {day.slice(0, 3)}
                </button>
              ))}
            </div>
            <div className="d-flex flex-column gap-2">
              {mealTypes.map((mt) => {
                const slot = weeklyMenus[mobileDay]?.[mt.id];
                const items = (slot?.itemIds || []).map((id) => foodItemsMap[id]?.name).filter(Boolean);
                const status = slot?.status || 'Draft';
                return (
                  <button
                    key={mt.id}
                    type="button"
                    onClick={() => openEditor(mobileDay, mt)}
                    className="ta-schedule-item"
                  >
                    <div className="d-flex align-items-center justify-content-between mb-1">
                      <div>
                        <div className="small fw-semibold text-dark">{mt.name}</div>
                        <div className="text-muted" style={{ fontSize: '0.74rem' }}>{items.length} items</div>
                      </div>
                      <span className={`ta-pill ${status === 'Published' ? 'ta-pill-success' : 'ta-pill-warning'}`}>
                        {status}
                      </span>
                    </div>
                    <div className="text-secondary" style={{ fontSize: '0.78rem' }}>
                      {items.length ? items.join(', ') : 'Tap to assign food items'}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Slot Editor */}
          {editingSlot && (
            <div className="border rounded-3 bg-light p-3 p-sm-4 mt-4">
              <div className="d-flex align-items-center justify-content-between mb-3">
                <strong className="small text-dark">
                  {editingSlot.day} – {editingSlot.mealType.name}
                </strong>
                <button type="button" onClick={() => setEditingSlot(null)} className="btn btn-sm btn-light p-1">
                  <X size={15} />
                </button>
              </div>
              <div className="ta-scrollbar row g-2 mb-3" style={{ maxHeight: '170px', overflowY: 'auto' }}>
                {foodItems.map((fi) => (
                  <div key={fi.id} className="col-sm-6 col-md-4">
                    <label className="d-flex align-items-center gap-2 bg-white border rounded-2 px-3 py-2 small mb-0" style={{ cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        className="form-check-input mt-0"
                        checked={selectedIds.includes(fi.id)}
                        onChange={() => toggleItem(fi.id)}
                      />
                      <span className="text-truncate">{fi.name}</span>
                    </label>
                  </div>
                ))}
              </div>
              <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
                <select
                  className="form-select form-select-sm"
                  style={{ width: '140px' }}
                  value={slotStatus}
                  onChange={(e) => setSlotStatus(e.target.value)}
                >
                  <option value="Draft">Draft</option>
                  <option value="Published">Published</option>
                </select>
                <div className="d-flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onSaveWeeklySlot(editingSlot.day, editingSlot.mealType.id, selectedIds, 'Draft');
                      setEditingSlot(null);
                    }}
                    className="btn btn-sm btn-ta-outline"
                  >
                    Save Weekly Menu
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onSaveWeeklySlot(editingSlot.day, editingSlot.mealType.id, selectedIds, 'Published');
                      setEditingSlot(null);
                    }}
                    className="btn btn-sm btn-ta-primary"
                  >
                    Publish Weekly Menu
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function CatalogModal({
  isOpen,
  onClose,
  initialTab,
  mealTypes,
  foodItems,
  onAddOrUpdateFoodItem,
  onDeleteFoodItem,
  onCreateMealType,
  onUpdateMealType,
  onDeleteMealType,
}) {
  const [tab, setTab] = useState(initialTab || 'items');
  const [editId, setEditId] = useState(null);
  const [itemName, setItemName] = useState('');
  const [itemCategory, setItemCategory] = useState('Veg');
  const [itemMealId, setItemMealId] = useState('');

  const [mtEditId, setMtEditId] = useState(null);
  const [mtName, setMtName] = useState('');
  const [mtTimeRange, setMtTimeRange] = useState('');

  useEffect(() => {
    if (isOpen) setTab(initialTab || 'items');
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  const handleFoodSubmit = (e) => {
    e.preventDefault();
    if (!itemName.trim()) return;
    onAddOrUpdateFoodItem({
      id: editId,
      name: itemName.trim(),
      category: itemCategory,
      mealTypeId: itemMealId || mealTypes[0]?.id,
    });
    setEditId(null);
    setItemName('');
  };

  const handleMealSubmit = (e) => {
    e.preventDefault();
    if (!mtName.trim() || !mtTimeRange.trim()) return;
    if (mtEditId) {
      onUpdateMealType({ id: mtEditId, name: mtName.trim(), timeRange: mtTimeRange.trim() });
    } else {
      onCreateMealType({ name: mtName.trim(), timeRange: mtTimeRange.trim() });
    }
    setMtEditId(null);
    setMtName('');
    setMtTimeRange('');
  };

  return (
    <div className="ta-modal-backdrop" onClick={onClose}>
      <div className="ta-modal-dialog" style={{ maxWidth: '680px' }} onClick={(e) => e.stopPropagation()}>
        <div className="d-flex align-items-center justify-content-between border-bottom px-4 py-3">
          <h3 className="h6 fw-semibold text-dark mb-0">Meal Types &amp; Food Items</h3>
          <button type="button" onClick={onClose} className="btn btn-sm btn-light" aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="ta-scrollbar flex-grow-1 overflow-auto p-4">
          <div className="d-flex gap-2 mb-3">
            <button
              type="button"
              onClick={() => setTab('items')}
              className={`btn btn-sm ${tab === 'items' ? 'btn-ta-primary' : 'btn-ta-outline'}`}
            >
              Food Items ({foodItems.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('meals')}
              className={`btn btn-sm ${tab === 'meals' ? 'btn-ta-primary' : 'btn-ta-outline'}`}
            >
              Meal Types ({mealTypes.length})
            </button>
          </div>

          {tab === 'items' ? (
            <>
              <form onSubmit={handleFoodSubmit} className="row g-2 border rounded-3 bg-light p-3 mb-3">
                <div className="col-sm-4">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Food item name"
                    value={itemName}
                    onChange={(e) => setItemName(e.target.value)}
                    required
                  />
                </div>
                <div className="col-sm-3">
                  <select
                    className="form-select form-select-sm"
                    value={itemCategory}
                    onChange={(e) => setItemCategory(e.target.value)}
                  >
                    <option value="Veg">Veg</option>
                    <option value="Non-Veg">Non-Veg</option>
                    <option value="Beverage">Beverage</option>
                    <option value="Snack">Snack</option>
                    <option value="Dessert">Dessert</option>
                  </select>
                </div>
                <div className="col-sm-3">
                  <select
                    className="form-select form-select-sm"
                    value={itemMealId}
                    onChange={(e) => setItemMealId(e.target.value)}
                  >
                    {mealTypes.map((mt) => (
                      <option key={mt.id} value={mt.id}>
                        {mt.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-sm-2 d-grid">
                  <button type="submit" className="btn btn-sm btn-ta-primary">
                    {editId ? 'Update' : 'Add'}
                  </button>
                </div>
              </form>

              <div className="d-flex flex-column">
                {foodItems.map((fi, idx) => (
                  <div
                    key={fi.id}
                    className={`d-flex align-items-center justify-content-between py-2 ${
                      idx < foodItems.length - 1 ? 'border-bottom' : ''
                    }`}
                  >
                    <div className="d-flex align-items-center gap-2">
                      <span className="small fw-medium text-dark">{fi.name}</span>
                      <span className="ta-pill ta-pill-neutral">{fi.category}</span>
                    </div>
                    <div className="d-flex gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditId(fi.id);
                          setItemName(fi.name);
                          setItemCategory(fi.category);
                          setItemMealId(fi.mealTypeId || '');
                        }}
                        className="btn btn-sm btn-ta-outline p-1"
                        title="Edit food item"
                      >
                        <Pencil size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteFoodItem(fi)}
                        className="btn btn-sm btn-ta-outline text-danger p-1"
                        title="Delete food item"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <>
              <form onSubmit={handleMealSubmit} className="row g-2 border rounded-3 bg-light p-3 mb-3">
                <div className="col-sm-5">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="e.g., Brunch"
                    value={mtName}
                    onChange={(e) => setMtName(e.target.value)}
                    required
                  />
                </div>
                <div className="col-sm-5">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="e.g., 10:30 AM - 11:30 AM"
                    value={mtTimeRange}
                    onChange={(e) => setMtTimeRange(e.target.value)}
                    required
                  />
                </div>
                <div className="col-sm-2 d-grid">
                  <button type="submit" className="btn btn-sm btn-ta-primary">
                    {mtEditId ? 'Update' : 'Create'}
                  </button>
                </div>
              </form>

              <div className="d-flex flex-column gap-2">
                {mealTypes.map((mt) => (
                  <div
                    key={mt.id}
                    className="d-flex align-items-center justify-content-between border rounded-3 px-3 py-2"
                  >
                    <div>
                      <div className="small fw-semibold text-dark">{mt.name}</div>
                      <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                        {mt.timeRange}
                      </div>
                    </div>
                    <div className="d-flex gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setMtEditId(mt.id);
                          setMtName(mt.name);
                          setMtTimeRange(mt.timeRange);
                        }}
                        className="btn btn-sm btn-ta-outline p-1"
                        title="Edit meal type"
                      >
                        <Pencil size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteMealType(mt)}
                        className="btn btn-sm btn-ta-outline text-danger p-1"
                        title="Delete meal type"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export function ConfirmDialog({ isOpen, message, onConfirm, onCancel }) {
  if (!isOpen) return null;
  return (
    <div className="ta-modal-backdrop" style={{ zIndex: 1080 }} onClick={onCancel}>
      <div
        className="ta-modal-dialog p-4 text-center"
        style={{ maxWidth: '380px' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="mx-auto mb-3 d-flex align-items-center justify-content-center rounded-circle bg-danger-subtle text-danger"
          style={{ width: '44px', height: '44px' }}
        >
          <AlertTriangle size={22} />
        </div>
        <h4 className="h6 fw-semibold text-dark mb-1">Confirm Deletion</h4>
        <p className="text-muted small mb-4">{message}</p>
        <div className="d-flex justify-content-center gap-2">
          <button type="button" onClick={onCancel} className="btn btn-sm btn-ta-outline px-3">
            Cancel
          </button>
          <button type="button" onClick={onConfirm} className="btn btn-sm btn-danger px-3">
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
