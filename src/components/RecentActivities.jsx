import React from 'react';

export default function RecentActivities({ activities, sectionRef }) {
  const getStatusClass = (status) => {
    if (status === 'Published') return 'ta-pill-success';
    if (status === 'Draft') return 'ta-pill-warning';
    if (status === 'Removed') return 'ta-pill-danger';
    return 'ta-pill-neutral';
  };

  return (
    <section ref={sectionRef} className="ta-card" aria-label="Recent Food Activities">
      <h2 className="h6 fw-semibold text-dark mb-3">Recent Food Activities</h2>

      {activities.length === 0 ? (
        <p className="text-center text-muted small py-4 mb-0">No recent food activities yet.</p>
      ) : (
        <div className="d-flex flex-column">
          {activities.slice(0, 6).map((act, idx) => (
            <div
              key={act.id}
              className={`d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-2 py-3 ${
                idx < Math.min(activities.length, 6) - 1 ? 'border-bottom' : ''
              }`}
            >
              <span className="small text-dark">{act.title}</span>
              <div className="d-flex align-items-center gap-3 flex-shrink-0">
                <span className={`ta-pill ${getStatusClass(act.status)}`}>{act.status}</span>
                <span className="text-muted ta-tabular" style={{ fontSize: '0.75rem' }}>
                  {act.time}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
