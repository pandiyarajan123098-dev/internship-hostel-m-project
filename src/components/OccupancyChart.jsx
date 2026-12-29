import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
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
  const total = occupiedCount + availableCount + reservedCount + maintenanceCount;
  const occupiedPct = total > 0 ? Math.round((occupiedCount / total) * 100) : 0;

  const chartData = [
    { name: 'Occupied', value: occupiedCount, color: '#1662e8' },
    { name: 'Available', value: availableCount, color: '#16a34a' },
    { name: 'Reserved', value: reservedCount, color: '#f59e0b' },
    { name: 'Maintenance', value: maintenanceCount, color: '#ef4444' },
  ].filter((d) => d.value > 0);

  const legendItems = [
    { label: 'Occupied', count: occupiedCount, color: '#1662e8', bg: '#eff4ff' },
    { label: 'Available', count: availableCount, color: '#16a34a', bg: '#dcfce7' },
    { label: 'Reserved', count: reservedCount, color: '#f59e0b', bg: '#fef3c7' },
    { label: 'Maintenance', count: maintenanceCount, color: '#ef4444', bg: '#fee2e2' },
  ];

  const blockStats = buildings.map((blk) => {
    const blkRoomIds = new Set(rooms.filter((r) => r.buildingId === blk.id).map((r) => r.id));
    const blkBeds = beds.filter((b) => blkRoomIds.has(b.roomId));
    const blkOcc = blkBeds.filter((b) => b.status === BED_STATUS.OCCUPIED).length;
    const pct = blkBeds.length > 0 ? Math.round((blkOcc / blkBeds.length) * 100) : 0;
    return { id: blk.id, name: blk.name, occupied: blkOcc, total: blkBeds.length, pct };
  });

  return (
    <section className="ta-card h-100 d-flex flex-column justify-content-between" aria-label="Occupancy Overview">
      <div>
        <h2 className="h6 fw-semibold mb-1 text-dark">Occupancy Overview</h2>
        <p className="text-muted small mb-0">Live bed distribution across hostels</p>
      </div>

      <div className="position-relative my-3" style={{ width: '100%', height: '195px' }}>
        {total === 0 ? (
          <div className="h-100 d-flex align-items-center justify-content-center text-muted small">
            No bed data available.
          </div>
        ) : (
          <>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={82}
                  paddingAngle={4}
                  cornerRadius={4}
                  stroke="none"
                >
                  {chartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value, name) => [`${value} beds`, name]}
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #eaecf0',
                    fontSize: '0.8rem',
                    boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div
              className="position-absolute top-50 start-50 translate-middle text-center"
              style={{ pointerEvents: 'none' }}
            >
              <div className="fs-4 fw-bold text-dark ta-tabular" style={{ lineHeight: 1.1 }}>
                {occupiedPct}%
              </div>
              <div className="text-muted fw-medium" style={{ fontSize: '0.72rem' }}>
                Occupied
              </div>
            </div>
          </>
        )}
      </div>

      {blockStats.length > 0 && (
        <div className="d-flex flex-column gap-2 mb-3">
          {blockStats.map((blk) => (
            <div key={blk.id} className="p-2 px-3 rounded-3 bg-light border">
              <div className="d-flex justify-content-between align-items-center mb-1" style={{ fontSize: '0.75rem' }}>
                <span className="fw-semibold text-dark">{blk.name}</span>
                <span className="text-muted ta-tabular">
                  {blk.occupied}/{blk.total} beds ({blk.pct}%)
                </span>
              </div>
              <div className="progress" style={{ height: '5px', backgroundColor: '#e2e8f0' }}>
                <div
                  className="progress-bar"
                  style={{ width: `${blk.pct}%`, backgroundColor: '#1662e8' }}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="row g-2 pt-2 border-top">
        {legendItems.map((item) => (
          <div key={item.label} className="col-6">
            <div
              className="d-flex align-items-center justify-content-between px-2 py-1 rounded-2"
              style={{ backgroundColor: item.bg }}
            >
              <span className="d-inline-flex align-items-center gap-1 fw-medium" style={{ fontSize: '0.74rem', color: '#1e293b' }}>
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
              </span>
              <span className="fw-bold text-dark ta-tabular" style={{ fontSize: '0.76rem' }}>
                {item.count}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
