import React, { useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';

export default function FoodItemsCard({
  foodItems,
  mealTypes,
  onOpenAddModal,
  onEditItem,
  onDeleteItem,
}) {
  const [filterMealId, setFilterMealId] = useState('ALL');

  const mealNameMap = {};
  mealTypes.forEach((mt) => {
    mealNameMap[mt.id] = mt.name;
  });

  const filtered =
    filterMealId === 'ALL'
      ? foodItems
      : foodItems.filter((fi) => fi.mealTypeId === filterMealId);

  return (
    <section className="ta-card" aria-label="Food Items Catalog">
      <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3 mb-3">
        <div>
          <h2 className="h6 fw-semibold text-dark mb-0">Food Items Catalog</h2>
          <p className="text-muted small mb-0">
            {foodItems.length} available hostel dishes across meal slots.
          </p>
        </div>
        <div className="d-flex align-items-center gap-2">
          <select
            className="form-select form-select-sm flex-grow-1"
            style={{ minWidth: '130px' }}
            value={filterMealId}
            onChange={(e) => setFilterMealId(e.target.value)}
            aria-label="Filter by meal type"
          >
            <option value="ALL">All Meals</option>
            {mealTypes.map((mt) => (
              <option key={mt.id} value={mt.id}>
                {mt.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={onOpenAddModal}
            className="btn btn-sm btn-ta-primary d-inline-flex align-items-center gap-1 flex-shrink-0 text-nowrap"
          >
            <Plus size={14} />
            <span>Add Item</span>
          </button>
        </div>
      </div>

      {/* Desktop & Tablet Table */}
      <div className="d-none d-md-block ta-table-wrap ta-scrollbar" style={{ maxHeight: '300px', overflowY: 'auto' }}>
        <table className="table ta-table">
          <thead>
            <tr>
              <th>Item Name</th>
              <th>Category</th>
              <th>Default Meal</th>
              <th className="text-end" style={{ width: '96px' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={4} className="text-center text-muted py-4">
                  No food items found for this meal type.
                </td>
              </tr>
            ) : (
              filtered.map((fi) => (
                <tr key={fi.id}>
                  <td className="fw-medium text-dark">{fi.name}</td>
                  <td>
                    <span className="ta-pill ta-pill-neutral">{fi.category}</span>
                  </td>
                  <td className="text-muted">{mealNameMap[fi.mealTypeId] || 'Any'}</td>
                  <td className="text-end">
                    <div className="d-inline-flex gap-1">
                      <button
                        type="button"
                        onClick={() => onEditItem(fi)}
                        className="btn btn-sm btn-ta-outline p-1"
                        title="Edit food item"
                      >
                        <Pencil size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteItem(fi)}
                        className="btn btn-sm btn-ta-outline text-danger p-1"
                        title="Delete food item"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Stacked List (No horizontal overflow) */}
      <div className="d-md-none ta-scrollbar d-flex flex-column gap-2" style={{ maxHeight: '340px', overflowY: 'auto' }}>
        {filtered.length === 0 ? (
          <p className="text-center text-muted small py-4 mb-0">
            No food items found for this meal type.
          </p>
        ) : (
          filtered.map((fi) => (
            <div
              key={fi.id}
              className="d-flex align-items-center justify-content-between gap-2 border bg-white p-3"
              style={{ borderRadius: '6px' }}
            >
              <div className="min-w-0">
                <div className="small fw-semibold text-dark text-truncate">{fi.name}</div>
                <div className="d-flex align-items-center gap-2 mt-1">
                  <span className="ta-pill ta-pill-neutral">{fi.category}</span>
                  <span className="text-muted" style={{ fontSize: '0.75rem' }}>
                    {mealNameMap[fi.mealTypeId] || 'Any'}
                  </span>
                </div>
              </div>
              <div className="d-flex align-items-center gap-1 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => onEditItem(fi)}
                  className="btn btn-sm btn-ta-outline p-2"
                  aria-label={`Edit ${fi.name}`}
                >
                  <Pencil size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteItem(fi)}
                  className="btn btn-sm btn-ta-outline text-danger p-2"
                  aria-label={`Delete ${fi.name}`}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
