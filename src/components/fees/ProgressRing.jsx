import React from 'react';

export default function ProgressRing({ percent = 0, label = 'Fully Paid', size = 144 }) {
  const stroke = 14;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(100, Number(percent) || 0));
  const dash = (clamped / 100) * c;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      role="img"
      aria-label={`${clamped.toFixed(1)}% ${label}`}
      className="flex-shrink-0"
    >
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#DCFCE7" strokeWidth={stroke} />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="#16A34A"
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={`${dash} ${c}`}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
      <text
        x="50%"
        y="46%"
        textAnchor="middle"
        fontSize="24"
        fontWeight="700"
        fill="#101828"
        className="hf-tabular"
      >
        {clamped.toFixed(1)}%
      </text>
      <text x="50%" y="62%" textAnchor="middle" fontSize="11" fontWeight="600" fill="#667085">
        {label}
      </text>
    </svg>
  );
}
