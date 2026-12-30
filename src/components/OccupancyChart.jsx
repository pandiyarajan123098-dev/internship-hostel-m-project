import React, { useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { Activity, Layers, Building2, PieChart as PieIcon } from 'lucide-react';
import { BED_STATUS } from '../data/roomBedData';

export default function OccupancyChart({
  occupiedCount,
  availableCount,
  reservedCount,
  maintenanceCount,
  buildings = [],
  rooms = [],
  beds = [],
}) {
  const [viewTab, setViewTab] = useState('overview');

  const total = occupiedCount + availableCount + reservedCount + maintenanceCount;
  const occupiedPct = total > 0 ? Math.round((occupiedCount / total) * 100) : 0;

  const statusItems = [
    {
      label: 'Occupied',
      count: occupiedCount,
      pct: total > 0 ? Math.round((occupiedCount / total) * 100) : 0,
      color: '#1662e8',
      bg: '#eff4ff',
      border: '#bfdbfe',
    },
    {
      label: 'Available',
      count: availableCount,
      pct: total > 0 ? Math.round((availableCount / total) * 100) : 0,
      color: '#16a34a',
      bg: '#dcfce7',
      border: '#86efac',
    },
    {
      label: 'Reserved',
      count: reservedCount,
      pct: total > 0 ? Math.round((reservedCount / total) * 100) : 0,
      color: '#f59e0b',
      bg: '#fef3c7',
      border: '#fde68a',
    },
    {
      label: 'Maintenance',
      count: maintenanceCount,
      pct: total > 0 ? Math.round((maintenanceCount / total) * 100) : 0,
      color: '#ef4444',
      bg: '#fee2e2',
      border: '#fecaca',
    },
  ];

  const blockStats = buildings.map((blk) => {
    const blkRoomIds = new Set(rooms.filter((r) => r.buildingId === blk.id).map((r) => r.id));
    const blkBeds = beds.filter((b) => blkRoomIds.has(b.roomId));
    const occ = blkBeds.filter((b) => b.status === BED_STATUS.OCCUPIED).length;
    const avail = blkBeds.filter((b) => b.status === BED_STATUS.AVAILABLE).length;
    const other = blkBeds.length - occ - avail;
    const pct = blkBeds.length > 0 ? Math.round((occ / blkBeds.length) * 100) : 0;
    return {
      id: blk.id,
      name: blk.name,
      Occupied: occ,
      Available: avail,
      'Res/Maint': other,
      total: blkBeds.length,
      pct,
    };
  });

  const roomTypeStats = React.useMemo(() => {
    const map = new Map();
    rooms.forEach((rm) => {
      const rmBeds = beds.filter((b) => b.roomId === rm.id);
      const occ = rmBeds.filter((b) => b.status === BED_STATUS.OCCUPIED).length;
      const cur = map.get(rm.roomType) || { type: rm.roomType, occupied: 0, total: 0 };
      cur.occupied += occ;
      cur.total += rmBeds.length;
      map.set(rm.roomType, cur);
    });
    return Array.from(map.values()).map((item) => ({
      ...item,
      pct: item.total > 0 ? Math.round((item.occupied / item.total) * 100) : 0,
    }));
  }, [rooms, beds]);

  const roomFillSummary = React.useMemo(() => {
    let full = 0;
    let partial = 0;
    let empty = 0;
    rooms.forEach((rm) => {
      const rmBeds = beds.filter((b) => b.roomId === rm.id);
      const occ = rmBeds.filter((b) => b.status === BED_STATUS.OCCUPIED).length;
      if (rmBeds.length > 0 && occ === rmBeds.length) full += 1;
      else if (occ > 0) partial += 1;
      else empty += 1;
    });
    return { full, partial, empty };
  }, [rooms, beds]);

  return (
    <section
      className="ta-card h-100 d-flex flex-column gap-3"
      aria-label="Occupancy Overview"
    >
      {/* Top Header + Modern Segmented Switcher */}
      <div className="d-flex flex-wrap align-items-start justify-content-between gap-2">
        <div>
          <div className="d-flex align-items-center gap-2">
            <h2 className="h6 fw-bold mb-0 text-dark">Occupancy Analytics</h2>
            <span
              className="px-2 py-0 rounded-pill fw-semibold d-inline-flex align-items-center gap-1"
              style={{
                backgroundColor: '#ecfdf3',
                color: '#15803d',
                fontSize: '0.68rem',
                lineHeight: '19px',
              }}
            >
              <Activity size={10} /> Live
            </span>
          </div>
          <p className="text-muted small mb-0">Real-time bed utilization &amp; capacity trends</p>
        </div>

        <div
          className="p-1 rounded-3 bg-light border d-inline-flex align-items-center gap-1"
          role="tablist"
          aria-label="Analytics View"
        >
          <button
            type="button"
            role="tab"
            aria-selected={viewTab === 'overview'}
            onClick={() => setViewTab('overview')}
            className={`btn btn-sm rounded-2 px-2 py-1 fw-semibold d-inline-flex align-items-center gap-1 ${
              viewTab === 'overview' ? 'btn-ta-primary' : 'btn-light bg-transparent border-0 text-muted'
            }`}
            style={{ fontSize: '0.73rem' }}
          >
            <PieIcon size={12} />
            <span>Overview</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewTab === 'blocks'}
            onClick={() => setViewTab('blocks')}
            className={`btn btn-sm rounded-2 px-2 py-1 fw-semibold d-inline-flex align-items-center gap-1 ${
              viewTab === 'blocks' ? 'btn-ta-primary' : 'btn-light bg-transparent border-0 text-muted'
            }`}
            style={{ fontSize: '0.73rem' }}
          >
            <Building2 size={12} />
            <span>Blocks</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewTab === 'types'}
            onClick={() => setViewTab('types')}
            className={`btn btn-sm rounded-2 px-2 py-1 fw-semibold d-inline-flex align-items-center gap-1 ${
              viewTab === 'types' ? 'btn-ta-primary' : 'btn-light bg-transparent border-0 text-muted'
            }`}
            style={{ fontSize: '0.73rem' }}
          >
            <Layers size={12} />
            <span>Types</span>
          </button>
        </div>
      </div>

      {/* Tab 1: Modern Stacked Allocation Bar + Breakdown Grid + Room Fill Summary */}
      {viewTab === 'overview' && (
        <div className="d-flex flex-column gap-3 flex-grow-1 justify-content-between">
          <div className="d-flex flex-column gap-3">
            <div className="p-3 rounded-3 border" style={{ backgroundColor: '#fafbfc' }}>
              <div className="d-flex align-items-baseline justify-content-between mb-2">
                <div>
                  <span className="fs-2 fw-bold text-dark ta-tabular" style={{ letterSpacing: '-0.03em' }}>
                    {occupiedPct}%
                  </span>
                  <span className="text-muted small ms-2">occupied</span>
                </div>
                <span className="text-muted small fw-medium ta-tabular">
                  {occupiedCount} of {total} beds filled
                </span>
              </div>

              {/* Proportional Multi-Segment Stacked Bar */}
              <div
                className="d-flex overflow-hidden rounded-pill"
                style={{ height: '12px', backgroundColor: '#e2e8f0', gap: '2px' }}
              >
                {statusItems.map((item) =>
                  item.count > 0 ? (
                    <div
                      key={item.label}
                      title={`${item.label}: ${item.count} beds (${item.pct}%)`}
                      style={{
                        width: `${(item.count / Math.max(total, 1)) * 100}%`,
                        backgroundColor: item.color,
                        transition: 'width 0.3s ease',
                      }}
                    />
                  ) : null
                )}
              </div>
            </div>

            <div className="row g-2">
              {statusItems.map((item) => (
                <div key={item.label} className="col-6">
                  <div
                    className="p-2 px-3 rounded-3 h-100 d-flex align-items-center justify-content-between"
                    style={{
                      backgroundColor: item.bg,
                      border: `1px solid ${item.border}`,
                    }}
                  >
                    <div>
                      <div className="d-flex align-items-center gap-1" style={{ fontSize: '0.75rem', color: '#334155', fontWeight: 600 }}>
                        <span
                          style={{
                            width: '7px',
                            height: '7px',
                            borderRadius: '9999px',
                            backgroundColor: item.color,
                            display: 'inline-block',
                          }}
                        />
                        {item.label}
                      </div>
                      <div className="text-muted" style={{ fontSize: '0.7rem' }}>
                        {item.pct}% of total
                      </div>
                    </div>
                    <span className="fs-5 fw-bold text-dark ta-tabular">{item.count}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Hostel-wide Room Fill Summary */}
          <div className="p-3 rounded-3 border bg-light d-flex flex-wrap align-items-center justify-content-between gap-2">
            <span className="small fw-semibold text-dark">
              Room Status ({rooms.length} total)
            </span>
            <div className="d-flex flex-wrap gap-1" style={{ fontSize: '0.72rem' }}>
              <span
                className="px-2 py-0 rounded-pill fw-semibold"
                style={{ backgroundColor: '#eff4ff', color: '#1662e8', lineHeight: '22px' }}
              >
                {roomFillSummary.full} Filled
              </span>
              <span
                className="px-2 py-0 rounded-pill fw-semibold"
                style={{ backgroundColor: '#fef3c7', color: '#b45309', lineHeight: '22px' }}
              >
                {roomFillSummary.partial} Partial
              </span>
              <span
                className="px-2 py-0 rounded-pill fw-semibold"
                style={{ backgroundColor: '#dcfce7', color: '#15803d', lineHeight: '22px' }}
              >
                {roomFillSummary.empty} Empty
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Interactive Block Comparison Bar Chart */}
      {viewTab === 'blocks' && (
        <div className="flex-grow-1 d-flex flex-column justify-content-center" style={{ minHeight: '220px' }}>
          {blockStats.length === 0 ? (
            <div className="text-center text-muted small py-4">No block data available.</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={blockStats} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eaecf0" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#475467' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #eaecf0',
                    fontSize: '0.8rem',
                    boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
                  }}
                />
                <Bar dataKey="Occupied" fill="#1662e8" radius={[6, 6, 0, 0]} maxBarSize={28} />
                <Bar dataKey="Available" fill="#16a34a" radius={[6, 6, 0, 0]} maxBarSize={28} />
                <Bar dataKey="Res/Maint" fill="#f59e0b" radius={[6, 6, 0, 0]} maxBarSize={28} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      )}

      {/* Tab 3: Room Type Utilization Bars */}
      {viewTab === 'types' && (
        <div className="d-flex flex-column gap-2 flex-grow-1 justify-content-center">
          {roomTypeStats.length === 0 ? (
            <div className="text-center text-muted small py-4">No room type data available.</div>
          ) : (
            roomTypeStats.map((rt) => (
              <div key={rt.type} className="p-2 px-3 rounded-3 border bg-light">
                <div className="d-flex justify-content-between align-items-center mb-1" style={{ fontSize: '0.78rem' }}>
                  <span className="fw-semibold text-dark">{rt.type}</span>
                  <span className="text-muted ta-tabular">
                    {rt.occupied}/{rt.total} beds ({rt.pct}%)
                  </span>
                </div>
                <div className="progress" style={{ height: '6px', backgroundColor: '#e2e8f0' }}>
                  <div
                    className="progress-bar"
                    style={{ width: `${rt.pct}%`, backgroundColor: '#1662e8' }}
                  />
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </section>
  );
}
