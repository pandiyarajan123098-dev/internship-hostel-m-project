import React, { useState } from 'react';
import { IndianRupee } from 'lucide-react';
import SectionCard from '../../shared/SectionCard';

export default function StudentFeeCard({
  totalFees = 48000,
  paidAmount = 36000,
  pendingAmount = 12000,
  paymentStatus = 'Partial Paid',
  onViewFees,
}) {
  const [paying, setPaying] = useState(false);
  const [payNotice, setPayNotice] = useState('');

  const formatINR = (val) => `₹${Number(val).toLocaleString('en-IN')}`;

  const handleQuickPay = () => {
    if (paying) return;
    setPaying(true);
    setTimeout(() => {
      setPaying(false);
      setPayNotice('Redirecting to fee payment summary...');
      setTimeout(() => setPayNotice(''), 2500);
      if (onViewFees) onViewFees();
    }, 350);
  };

  return (
    <SectionCard
      title="My Fee Overview"
      icon={IndianRupee}
      iconBg="#2563EB"
      iconColor="#FFFFFF"
      actionLabel="Fee History"
      onAction={onViewFees}
    >
      <div className="stu-fee-rows">
        <div className="stu-fee-row">
          <span style={{ color: '#64748B', fontWeight: 500 }}>Total Semester Fees</span>
          <span style={{ fontWeight: 700, color: '#172554' }}>{formatINR(totalFees)}</span>
        </div>

        <div className="stu-fee-row">
          <span style={{ color: '#64748B', fontWeight: 500 }}>Paid Amount</span>
          <span style={{ fontWeight: 700, color: '#10B981' }}>{formatINR(paidAmount)}</span>
        </div>

        <div className="stu-fee-row">
          <span style={{ color: '#64748B', fontWeight: 500 }}>Pending Amount</span>
          <span style={{ fontWeight: 700, color: '#F97316' }}>{formatINR(pendingAmount)}</span>
        </div>

        <div className="stu-fee-row">
          <span style={{ color: '#64748B', fontWeight: 500 }}>Payment Status</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className="hms-pill hms-pill-orange">{paymentStatus}</span>
            {pendingAmount > 0 && (
              <button
                type="button"
                className="stu-btn-primary"
                style={{ padding: '6px 12px', fontSize: '0.78rem', display: 'inline-flex', alignItems: 'center', gap: 6 }}
                onClick={handleQuickPay}
                disabled={paying}
              >
                {paying && <span className="hms-spinner" />}
                <span>{paying ? 'Processing...' : 'Pay Now'}</span>
              </button>
            )}
          </div>
        </div>

        {payNotice && (
          <div className="hms-toast-banner info" style={{ padding: '8px 12px', fontSize: '0.8rem' }} role="status">
            <span>{payNotice}</span>
          </div>
        )}
      </div>
    </SectionCard>
  );
}
