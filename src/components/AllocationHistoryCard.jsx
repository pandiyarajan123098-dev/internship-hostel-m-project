import React from 'react';

const ACTION_BADGE = {
  Allocated: { bg: '#ecfdf3', color: '#067647' },
  Transferred: { bg: '#eff4ff', color: '#1662e8' },
  'Checked Out': { bg: '#f2f4f7', color: '#344054' },
  Reserved: { bg: '#fffaeb', color: '#b54708' },
  Maintenance: { bg: '#fef3f2', color: '#b42318' },
  Room: { bg: '#f5f3ff', color: '#5925dc' },
};

export default function AllocationHistoryCard({ history }) {
  return (
    <section className="ta-card h-100" aria-label="Allocation History">
      <div className="d-flex align-items-center justify-content-between mb-3">
        <div>
          <h2 className="h6 fw-semibold mb-0 text-dark">Allocation &amp; Room Log</h2>
          <p className="text-muted small mb-0">Recent bed assignments &amp; transfers</p>
        </div>
      </div>

      {history.length === 0 ? (
        <p className="text-muted small text-center py-4 mb-0">No recent room or bed activity.</p>
      ) : (
        <div className="d-flex flex-column gap-2 ta-scrollbar" style={{ maxHeight: '340px', overflowY: 'auto' }}>
          {history.slice(0, 12).map((item) => {
            const badge = ACTION_BADGE[item.action] || { bg: '#f2f4f7', color: '#344054' };
            return (
              <div
                key={item.id}
                className="d-flex align-items-start justify-content-between gap-2 py-2 border-bottom"
              >
                <div className="min-w-0">
                  <div className="small text-dark fw-medium">{item.title}</div>
                  <div className="text-muted" style={{ fontSize: '0.73rem' }}>
                    {item.time}
                  </div>
                </div>
                <span
                  className="px-2 py-1 rounded-pill fw-semibold flex-shrink-0"
                  style={{
                    fontSize: '0.7rem',
                    backgroundColor: badge.bg,
                    color: badge.color,
                  }}
                >
                  {item.action}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
