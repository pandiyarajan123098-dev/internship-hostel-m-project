import React from 'react';
import { AlertCircle } from 'lucide-react';
import SectionCard from '../../shared/SectionCard';

export default function PendingComplaintsCard({
  count = 3,
  status = 'Needs Attention',
  onViewComplaints,
}) {
  return (
    <SectionCard
      title="Pending Complaints"
      icon={AlertCircle}
      iconBg="#8B5CF6"
      iconColor="#FFFFFF"
      actionLabel="View Complaints"
      onAction={onViewComplaints}
    >
      <div className="admin-complaints-body">
        <div>
          <div className="admin-complaints-count">{count}</div>
          <span className="hms-pill hms-pill-purple">{status}</span>
        </div>

        {/* Soft decorative document + alert illustration matching reference */}
        <svg
          width="74"
          height="74"
          viewBox="0 0 74 74"
          fill="none"
          aria-hidden="true"
        >
          <rect
            x="10"
            y="8"
            width="46"
            height="58"
            rx="8"
            fill="#EFF6FF"
            stroke="#DBEAFE"
            strokeWidth="1.5"
          />
          <rect x="19" y="20" width="24" height="4" rx="2" fill="#BFDBFE" />
          <rect x="19" y="30" width="28" height="4" rx="2" fill="#BFDBFE" />
          <rect x="19" y="40" width="18" height="4" rx="2" fill="#BFDBFE" />
          <path
            d="M54 38L66 59C66.8 60.3 65.8 62 64.3 62H43.7C42.2 62 41.2 60.3 42 59L54 38Z"
            fill="#64748B"
          />
          <rect x="53" y="46" width="2" height="7" rx="1" fill="#FFFFFF" />
          <circle cx="54" cy="56.5" r="1.2" fill="#FFFFFF" />
        </svg>
      </div>
    </SectionCard>
  );
}
