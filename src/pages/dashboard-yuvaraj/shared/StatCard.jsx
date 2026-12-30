import React, { useEffect, useState } from 'react';
import { ArrowUp, ArrowDown } from 'lucide-react';

const TONE_STYLES = {
  blue: {
    iconBg: '#EFF6FF',
    iconColor: '#2563EB',
    waveFill: '#EFF6FF',
  },
  purple: {
    iconBg: '#F3E8FF',
    iconColor: '#8B5CF6',
    waveFill: '#F5F3FF',
  },
  green: {
    iconBg: '#ECFDF5',
    iconColor: '#10B981',
    waveFill: '#ECFDF5',
  },
  orange: {
    iconBg: '#FFF7ED',
    iconColor: '#F97316',
    waveFill: '#FFF7ED',
  },
};

function useAnimatedDisplayValue(rawValue, duration = 550) {
  const [display, setDisplay] = useState(rawValue);

  useEffect(() => {
    const str = String(rawValue);
    // Only animate pure numbers, currency (₹12,000), or percentages (94%)
    const match = str.match(/^([₹]?)([\d,]+)(%?)$/);
    if (!match) {
      setDisplay(rawValue);
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setDisplay(rawValue);
      return;
    }

    const [, prefix, numStr, suffix] = match;
    const target = Number(numStr.replace(/,/g, ''));
    if (!Number.isFinite(target) || target === 0) {
      setDisplay(rawValue);
      return;
    }

    let rafId = null;
    const start = performance.now();
    const useCommas = numStr.includes(',');

    const tick = (now) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(target * eased);
      const formatted = useCommas
        ? current.toLocaleString('en-IN')
        : String(current);
      setDisplay(`${prefix}${formatted}${suffix}`);
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [rawValue, duration]);

  return display;
}

export default function StatCard({
  label,
  value,
  trend,
  trendDirection = 'up', // 'up' | 'down' | 'neutral'
  icon: Icon,
  tone = 'blue',
  onClick,
}) {
  const palette = TONE_STYLES[tone] || TONE_STYLES.blue;
  const animatedValue = useAnimatedDisplayValue(value);

  return (
    <div
      className={`hms-stat-card ${onClick ? 'clickable' : ''}`}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
    >
      <div
        className="hms-stat-icon"
        style={{ backgroundColor: palette.iconBg, color: palette.iconColor }}
      >
        {Icon && <Icon size={22} strokeWidth={2} />}
      </div>

      <div className="hms-stat-body">
        <div className="hms-stat-label">{label}</div>
        <div className="hms-stat-value">{animatedValue}</div>
        {trend !== undefined && trend !== null && (
          <div className={`hms-stat-trend ${trendDirection}`}>
            {trendDirection === 'up' && <ArrowUp size={13} strokeWidth={2.5} />}
            {trendDirection === 'down' && <ArrowDown size={13} strokeWidth={2.5} />}
            <span>{trend}</span>
          </div>
        )}
      </div>

      {/* Subtle corner wave matching reference stat cards */}
      <svg
        className="hms-stat-wave"
        viewBox="0 0 110 48"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M15,48 C48,44 68,14 110,10 L110,48 Z"
          fill={palette.waveFill}
        />
      </svg>
    </div>
  );
}
