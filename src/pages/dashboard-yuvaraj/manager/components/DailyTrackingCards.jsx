import React from 'react';
import { CreditCard, AlertCircle, UserCheck, Utensils, CheckCircle2 } from 'lucide-react';
import SectionCard from '../../shared/SectionCard';

const FEE_TRACKING = [
  { id: 1, student: 'Aravind Kumar', room: 'A-104', amount: '₹12,000', status: 'Paid Today' },
  { id: 2, student: 'Meera Krishnan', room: 'C-202', amount: '₹12,000', status: 'Due in 3 Days' },
  { id: 3, student: 'Siddharth Patel', room: 'B-115', amount: '₹6,000', status: 'Partial' },
];

const PENDING_COMPLAINTS = [
  { id: 1, title: 'Water tap leakage in Block A-204', time: '2 hours ago', priority: 'High' },
  { id: 2, title: 'Wi-Fi router reset needed on Floor 3', time: '4 hours ago', priority: 'Medium' },
  { id: 3, title: 'Corridor light replacement in Block C', time: 'Yesterday', priority: 'Low' },
];

const RECENT_VISITORS = [
  { id: 1, visitor: 'Suresh Verma', relation: 'Parent of Karan (A-204)', status: 'Checked In' },
  { id: 2, visitor: 'Neha Gupta', relation: 'Sister of Ananya (C-105)', status: 'Checked Out' },
];

export default function DailyTrackingCards({ onNavigate }) {
  return (
    <>
      <div className="hms-row-equal">
        {/* Fee Payment Tracking */}
        <SectionCard
          title="Fee Payment Tracking"
          icon={CreditCard}
          iconBg="#EFF6FF"
          iconColor="#2563EB"
          actionLabel="Track Fees"
          onAction={() => onNavigate('fees')}
        >
          <div className="mgr-list">
            {FEE_TRACKING.map((item) => (
              <div key={item.id} className="mgr-list-item">
                <div>
                  <div className="mgr-item-title">{item.student}</div>
                  <div className="mgr-item-sub">
                    Room {item.room} • {item.amount}
                  </div>
                </div>
                <span
                  className={`hms-pill ${
                    item.status === 'Paid Today'
                      ? 'hms-pill-green'
                      : item.status === 'Partial'
                      ? 'hms-pill-blue'
                      : 'hms-pill-orange'
                  }`}
                >
                  {item.status}
                </span>
              </div>
            ))}
          </div>
        </SectionCard>

        {/* Pending Complaints */}
        <SectionCard
          title="Pending Complaints"
          icon={AlertCircle}
          iconBg="#F3E8FF"
          iconColor="#8B5CF6"
          actionLabel="Review All"
          onAction={() => onNavigate('complaints')}
        >
          <div className="mgr-list">
            {PENDING_COMPLAINTS.map((c) => (
              <div key={c.id} className="mgr-list-item">
                <div>
                  <div className="mgr-item-title">{c.title}</div>
                  <div className="mgr-item-sub">{c.time}</div>
                </div>
                <span
                  className={`hms-pill ${
                    c.priority === 'High'
                      ? 'hms-pill-orange'
                      : c.priority === 'Medium'
                      ? 'hms-pill-purple'
                      : 'hms-pill-neutral'
                  }`}
                >
                  {c.priority}
                </span>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>

      <div className="hms-row-equal">
        {/* Visitor Management Overview */}
        <SectionCard
          title="Visitor Management Overview"
          icon={UserCheck}
          iconBg="#FFF7ED"
          iconColor="#F97316"
          actionLabel="Visitor Log"
          onAction={() => onNavigate('visitors')}
        >
          <div className="mgr-mini-metrics">
            <div className="mgr-mini-box">
              <div className="mgr-mini-label">Visitors Today</div>
              <div className="mgr-mini-val">9</div>
            </div>
            <div className="mgr-mini-box">
              <div className="mgr-mini-label">Currently Inside</div>
              <div className="mgr-mini-val">3</div>
            </div>
          </div>
          <div className="mgr-list">
            {RECENT_VISITORS.map((v) => (
              <div key={v.id} className="mgr-list-item">
                <div>
                  <div className="mgr-item-title">{v.visitor}</div>
                  <div className="mgr-item-sub">{v.relation}</div>
                </div>
                <span
                  className={`hms-pill ${
                    v.status === 'Checked In' ? 'hms-pill-green' : 'hms-pill-neutral'
                  }`}
                >
                  {v.status}
                </span>
              </div>
            ))}
          </div>
        </SectionCard>

        {/* Food Management Overview */}
        <SectionCard
          title="Food Management Overview"
          icon={Utensils}
          iconBg="#ECFDF5"
          iconColor="#10B981"
          actionLabel="Manage Menu"
          onAction={() => onNavigate('food')}
        >
          <div className="mgr-mini-metrics">
            <div className="mgr-mini-box">
              <div className="mgr-mini-label">Meals Served Today</div>
              <div className="mgr-mini-val">320</div>
            </div>
            <div className="mgr-mini-box">
              <div className="mgr-mini-label">Kitchen Status</div>
              <div style={{ marginTop: 4 }}>
                <span className="hms-pill hms-pill-green">
                  <CheckCircle2 size={13} />
                  <span>On Track</span>
                </span>
              </div>
            </div>
          </div>
          <div className="mgr-list">
            <div className="mgr-list-item">
              <div>
                <div className="mgr-item-title">Today&apos;s Lunch Menu</div>
                <div className="mgr-item-sub">Rice, Sambar, Vegetable, Curd</div>
              </div>
              <span className="hms-pill hms-pill-blue">Serving</span>
            </div>
            <div className="mgr-list-item">
              <div>
                <div className="mgr-item-title">Today&apos;s Dinner Menu</div>
                <div className="mgr-item-sub">Chapati, Dal Fry, Paneer Masala</div>
              </div>
              <span className="hms-pill hms-pill-neutral">Scheduled</span>
            </div>
          </div>
        </SectionCard>
      </div>
    </>
  );
}
