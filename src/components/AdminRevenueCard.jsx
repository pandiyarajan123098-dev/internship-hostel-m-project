import React from 'react';
import { IndianRupee, TrendingUp, Building2, BedDouble } from 'lucide-react';
import { BED_STATUS } from '../data/roomBedData';

export default function AdminRevenueCard({ buildings, rooms, beds }) {
  const roomsMap = React.useMemo(
    () => Object.fromEntries(rooms.map((r) => [r.id, r])),
    [rooms]
  );

  const occupiedRevenue = beds.reduce((sum, b) => {
    if (b.status !== BED_STATUS.OCCUPIED) return sum;
    return sum + Number(roomsMap[b.roomId]?.monthlyRent || 0);
  }, 0);

  const potentialRevenue = beds.reduce((sum, b) => {
    return sum + Number(roomsMap[b.roomId]?.monthlyRent || 0);
  }, 0);

  const vacantValue = Math.max(0, potentialRevenue - occupiedRevenue);
  const realizationPct =
    potentialRevenue > 0 ? Math.round((occupiedRevenue / potentialRevenue) * 100) : 0;

  const blockBreakdown = buildings.map((blk) => {
    const blkRooms = rooms.filter((r) => r.buildingId === blk.id);
    const blkRoomIds = new Set(blkRooms.map((r) => r.id));
    const blkBeds = beds.filter((b) => blkRoomIds.has(b.roomId));
    const blkOccupied = blkBeds.filter((b) => b.status === BED_STATUS.OCCUPIED);
    const blkRevenue = blkOccupied.reduce(
      (sum, b) => sum + Number(roomsMap[b.roomId]?.monthlyRent || 0),
      0
    );
    const blkPotential = blkBeds.reduce(
      (sum, b) => sum + Number(roomsMap[b.roomId]?.monthlyRent || 0),
      0
    );
    let fullRooms = 0;
    let partialRooms = 0;
    let emptyRooms = 0;

    blkRooms.forEach((rm) => {
      const rmBeds = blkBeds.filter((b) => b.roomId === rm.id);
      const occInRm = rmBeds.filter((b) => b.status === BED_STATUS.OCCUPIED).length;
      if (rmBeds.length > 0 && occInRm === rmBeds.length) {
        fullRooms += 1;
      } else if (occInRm > 0) {
        partialRooms += 1;
      } else {
        emptyRooms += 1;
      }
    });

    return {
      id: blk.id,
      name: blk.name,
      roomsCount: blkRooms.length,
      fullRooms,
      partialRooms,
      emptyRooms,
      occupiedCount: blkOccupied.length,
      totalBeds: blkBeds.length,
      revenue: blkRevenue,
      potential: blkPotential,
    };
  });

  return (
    <section className="ta-card h-100 d-flex flex-column justify-content-between" aria-label="Room Revenue Summary">
      <div>
        <div className="d-flex align-items-center justify-content-between mb-3">
          <div>
            <h2 className="h6 fw-semibold mb-0 text-dark">Room Revenue Summary</h2>
            <p className="text-muted small mb-0">Monthly rent &amp; block-wise yield</p>
          </div>
          <span
            className="d-inline-flex align-items-center justify-content-center rounded-3"
            style={{ width: '34px', height: '34px', backgroundColor: '#eff4ff', color: '#1662e8' }}
          >
            <IndianRupee size={16} />
          </span>
        </div>

        {/* Total Occupied Monthly Revenue */}
        <div
          className="p-3 rounded-3 mb-3 text-white"
          style={{
            background: 'linear-gradient(135deg, #1662e8 0%, #2563eb 60%, #1d4ed8 100%)',
            boxShadow: '0 8px 20px rgba(22, 98, 232, 0.2)',
          }}
        >
          <div className="d-flex align-items-center justify-content-between mb-1">
            <span className="small fw-medium" style={{ color: 'rgba(255,255,255,0.85)' }}>
              Occupied Monthly Rent
            </span>
            <span
              className="badge rounded-pill fw-semibold d-inline-flex align-items-center gap-1"
              style={{
                backgroundColor: 'rgba(255,255,255,0.2)',
                color: '#ffffff',
                fontSize: '0.72rem',
              }}
            >
              <TrendingUp size={11} /> {realizationPct}% realized
            </span>
          </div>
          <div className="fs-4 fw-bold ta-tabular mb-2">
            ₹{occupiedRevenue.toLocaleString('en-IN')}
            <span className="fw-normal ms-1" style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.8)' }}>
              / ₹{potentialRevenue.toLocaleString('en-IN')} max
            </span>
          </div>
          <div className="progress" style={{ height: '6px', backgroundColor: 'rgba(255,255,255,0.25)' }}>
            <div
              className="progress-bar"
              role="progressbar"
              style={{ width: `${realizationPct}%`, backgroundColor: '#ffffff' }}
              aria-valuenow={realizationPct}
              aria-valuemin={0}
              aria-valuemax={100}
            />
          </div>
        </div>

        {/* Block-wise Breakdown */}
        <div className="d-flex flex-column gap-3">
          {blockBreakdown.map((blk) => {
            const bedOccPct =
              blk.totalBeds > 0 ? Math.round((blk.occupiedCount / blk.totalBeds) * 100) : 0;
            return (
              <div
                key={blk.id}
                className="rbm-hover-card p-3 rounded-3 border bg-white d-flex flex-column gap-2"
              >
                <div className="d-flex align-items-start justify-content-between gap-2">
                  <div className="d-flex align-items-center gap-2">
                    <span
                      className="d-inline-flex align-items-center justify-content-center rounded-2 flex-shrink-0"
                      style={{
                        width: '32px',
                        height: '32px',
                        backgroundColor: '#eff4ff',
                        color: '#1662e8',
                      }}
                    >
                      <Building2 size={15} />
                    </span>
                    <div>
                      <div className="small fw-bold text-dark">{blk.name}</div>
                      <div className="text-muted" style={{ fontSize: '0.73rem' }}>
                        {blk.roomsCount} {blk.roomsCount === 1 ? 'room' : 'rooms'} configured
                      </div>
                    </div>
                  </div>
                  <div className="text-end">
                    <div className="small fw-bold text-dark ta-tabular">
                      ₹{blk.revenue.toLocaleString('en-IN')}
                    </div>
                    <div className="text-muted" style={{ fontSize: '0.7rem' }}>
                      of ₹{blk.potential.toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>

                {/* Bed Occupancy Progress */}
                <div className="p-2 rounded-2 bg-light border">
                  <div className="d-flex align-items-center justify-content-between mb-1" style={{ fontSize: '0.74rem' }}>
                    <span className="d-inline-flex align-items-center gap-1 fw-semibold text-dark">
                      <BedDouble size={13} className="text-primary" />
                      <span>
                        {blk.occupiedCount}/{blk.totalBeds} beds occupied
                      </span>
                    </span>
                    <span className="fw-bold text-primary ta-tabular">{bedOccPct}%</span>
                  </div>
                  <div className="progress" style={{ height: '6px', backgroundColor: '#e2e8f0' }}>
                    <div
                      className="progress-bar"
                      role="progressbar"
                      style={{ width: `${bedOccPct}%`, backgroundColor: '#1662e8' }}
                      aria-valuenow={bedOccPct}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    />
                  </div>
                </div>

                {/* Room Fill Breakdown Pills */}
                <div className="d-flex flex-wrap gap-1 pt-1" style={{ fontSize: '0.7rem' }}>
                  <span
                    className="px-2 py-0 rounded-pill fw-semibold"
                    style={{ backgroundColor: '#eff4ff', color: '#1662e8', lineHeight: '20px' }}
                  >
                    {blk.fullRooms} {blk.fullRooms === 1 ? 'Room' : 'Rooms'} Filled
                  </span>
                  <span
                    className="px-2 py-0 rounded-pill fw-semibold"
                    style={{ backgroundColor: '#fef3c7', color: '#b45309', lineHeight: '20px' }}
                  >
                    {blk.partialRooms} {blk.partialRooms === 1 ? 'Room' : 'Rooms'} Partial
                  </span>
                  <span
                    className="px-2 py-0 rounded-pill fw-semibold"
                    style={{ backgroundColor: '#dcfce7', color: '#15803d', lineHeight: '20px' }}
                  >
                    {blk.emptyRooms} {blk.emptyRooms === 1 ? 'Room' : 'Rooms'} Empty
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer Vacant Capacity Note */}
      <div className="pt-3 mt-3 border-top d-flex align-items-center justify-content-between small">
        <span className="text-muted">Vacant / Unbilled Capacity</span>
        <span className="fw-semibold text-dark ta-tabular">
          ₹{vacantValue.toLocaleString('en-IN')}/mo
        </span>
      </div>
    </section>
  );
}
