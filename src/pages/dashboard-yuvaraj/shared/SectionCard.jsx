import React from 'react';
import { ArrowRight } from 'lucide-react';

export default function SectionCard({
  title,
  icon: Icon,
  iconBg = '#EFF6FF',
  iconColor = '#2563EB',
  actionLabel,
  onAction,
  headerRight,
  children,
  className = '',
  style,
}) {
  return (
    <section className={`hms-section-card ${className}`} style={style}>
      <div className="hms-section-header">
        <div className="hms-section-title-group">
          {Icon && (
            <span
              className="hms-section-icon"
              style={{ backgroundColor: iconBg, color: iconColor }}
            >
              <Icon size={15} strokeWidth={2.2} />
            </span>
          )}
          <h2 className="hms-section-title">{title}</h2>
        </div>

        {headerRight ? (
          headerRight
        ) : actionLabel ? (
          <button
            type="button"
            className="hms-link-action"
            onClick={onAction}
          >
            <span>{actionLabel}</span>
            <ArrowRight size={14} />
          </button>
        ) : null}
      </div>

      {children}
    </section>
  );
}
