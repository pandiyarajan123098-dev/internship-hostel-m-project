import React, { useState } from 'react';

const ROLE_CONTENT = {
  student: {
    label: 'Student',
    badge: 'Student Portal',
    heroTitle: 'Your hostel life, simplified.',
    heroSubtitle:
      'View room assignments, track fee payments, check dining menus, and stay updated with hostel notices in one place.',
    formSubtitle: 'Sign in with your Student ID to access your dashboard',
    idLabel: 'User ID',
    idPlaceholder: 'STU-2026-001',
    buttonText: 'Login as Student',
    portalNote: 'CodeSpark · Verified Student Portal',
    chips: [
      { label: 'Rooms & Beds', bg: '#eef4ff', color: '#1d63ed' },
      { label: 'Food & Mess', bg: '#fff7e6', color: '#d97706' },
      { label: 'Fee Status', bg: '#e8f8ee', color: '#16a34a' },
    ],
  },
  manager: {
    label: 'Manager',
    badge: 'Manager Portal',
    heroTitle: 'Oversee daily hostel operations.',
    heroSubtitle:
      'Monitor occupancy, coordinate dining schedules, approve student requests, and review operational updates in one place.',
    formSubtitle: 'Sign in with your Manager ID to access your dashboard',
    idLabel: 'User ID',
    idPlaceholder: 'MGR-2026-01',
    buttonText: 'Login as Manager',
    portalNote: 'CodeSpark · Verified Hostel Manager Portal',
    chips: [
      { label: 'Occupancy', bg: '#eef4ff', color: '#1d63ed' },
      { label: 'Meal Schedules', bg: '#f3f0ff', color: '#6d5ce7' },
      { label: 'Requests', bg: '#e8f8ee', color: '#16a34a' },
    ],
  },
  admin: {
    label: 'Admin',
    badge: 'Admin Monitor',
    heroTitle: 'Streamline your hostel management.',
    heroSubtitle:
      'Configure blocks, rooms, capacity, fees, and oversee hostel operations from one clean workspace.',
    formSubtitle: 'Sign in with your Admin ID to manage hostel operations',
    idLabel: 'User ID',
    idPlaceholder: 'ADM-1001',
    buttonText: 'Login as Admin',
    portalNote: 'CodeSpark · Verified Hostel Administration Portal',
    chips: [
      { label: 'Room & Bed', bg: '#eef4ff', color: '#1d63ed' },
      { label: 'Fee Reports', bg: '#fff7e6', color: '#d97706' },
      { label: 'Staff Control', bg: '#e8f8ee', color: '#16a34a' },
    ],
  },
};

function CodeSparkLogo() {
  return (
    <div className="cs-brand">
      <div className="cs-brand-icon" aria-hidden="true">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m16 2-2.3 2.3a3 3 0 0 0 0 4.2l1.8 1.8a3 3 0 0 0 4.2 0L22 8" />
          <path d="M15 15 3.3 3.3a4.2 4.2 0 0 0 0 6l7.3 7.3c.7.7 2 .7 2.8 0L15 15Zm0 0 7 7" />
          <path d="m2.1 21.8 6.4-6.3" />
          <path d="m19 5-7 7" />
        </svg>
      </div>
      <span className="cs-brand-name">CodeSpark</span>
    </div>
  );
}

function StudentIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M22 10L12 5L2 10L12 15L22 10Z" />
      <path d="M6 12.5V17C6 18.7 8.7 20 12 20C15.3 20 18 18.7 18 17V12.5" />
    </svg>
  );
}

function ManagerIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2" y="7" width="20" height="14" rx="2" />
      <path d="M16 7V5A2 2 0 0 0 14 3H10A2 2 0 0 0 8 5V7" />
      <path d="M2 12H22" />
    </svg>
  );
}

function AdminIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 22S20 18 20 12V5L12 2L4 5V12C4 18 12 22 12 22Z" />
      <path d="M9 12L11 14L15 10" />
    </svg>
  );
}

function UserIdIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <circle cx="9" cy="11" r="2" />
      <path d="M6 16C6.7 14.5 7.8 14 9 14C10.2 14 11.3 14.5 12 16" />
      <path d="M15 10H18" />
      <path d="M15 14H18" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7A4 4 0 0 1 16 7V11" />
    </svg>
  );
}

function EyeIcon({ visible }) {
  if (visible) {
    return (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20C5 20 1 12 1 12A18.45 18.45 0 0 1 5.06 6.06" />
        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4C19 4 23 12 23 12A18.5 18.5 0 0 1 20.16 15.9" />
        <path d="M1 1L23 23" />
      </svg>
    );
  }
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M1 12S5 4 12 4S23 12 23 12S19 20 12 20S1 12 1 12Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function LoginArrowIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12H19" />
      <path d="M13 6L19 12L13 18" />
    </svg>
  );
}

function ShieldDotIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 22S20 18 20 12V5L12 2L4 5V12C4 18 12 22 12 22Z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

export default function Login({ onLogin, redirectTo = '/dashboard' }) {
  const [role, setRole] = useState('student');
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [helperNotice, setHelperNotice] = useState('');

  const content = ROLE_CONTENT[role];

  const handleRoleSwitch = (nextRole) => {
    setRole(nextRole);
    setError('');
    setHelperNotice('');
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const trimmedId = userId.trim();

    if (!trimmedId) {
      setError(`Please enter your ${content.label} User ID.`);
      return;
    }

    if (!password.trim()) {
      setError('Please enter your password.');
      return;
    }

    setError('');

    const sessionPayload = {
      role,
      userId: trimmedId,
      isAuthenticated: true,
      loginTime: new Date().toISOString(),
    };

    try {
      const storage = rememberMe ? window.localStorage : window.sessionStorage;
      storage.setItem('codespark_user', JSON.stringify(sessionPayload));
    } catch {
      // Storage may be unavailable in restricted environments
    }

    if (typeof onLogin === 'function') {
      onLogin(sessionPayload);
      return;
    }

    window.location.href = redirectTo;
  };

  return (
    <div className="cs-login-backdrop">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

        .cs-login-backdrop,
        .cs-login-backdrop * {
          box-sizing: border-box;
        }

        .cs-login-backdrop {
          --font-sans: 'Plus Jakarta Sans', 'Inter', system-ui, -apple-system, sans-serif;
          --color-primary: #1a64f0;
          --color-primary-hover: #1453cf;
          --color-primary-soft: #eef4ff;
          --color-primary-border: #cfe0ff;
          --color-canvas: #f4f6fa;
          --color-panel-tint: #f8faff;
          --color-surface: #ffffff;
          --color-border: #e5e9f2;
          --color-text-main: #0f172a;
          --color-text-secondary: #475569;
          --color-text-muted: #64748b;
          --color-text-subtle: #94a3b8;
          --color-danger: #dc2626;
          --color-danger-bg: #fee2e2;
          --color-success: #16a34a;
          --color-success-bg: #e8f8ee;
          --radius-frame: 20px;
          --radius-card: 14px;
          --radius-control: 10px;
          --radius-pill: 9999px;
          --shadow-frame: 0 1px 3px rgba(15, 23, 42, 0.04), 0 18px 40px -12px rgba(15, 23, 42, 0.08);
          --shadow-sm: 0 1px 2px rgba(15, 23, 42, 0.04);
          --shadow-primary: 0 6px 18px -6px rgba(26, 100, 240, 0.55);

          min-height: 100vh;
          width: 100%;
          padding: 28px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: var(--font-sans);
          color: var(--color-text-main);
          background-color: var(--color-canvas);
          background-image:
            radial-gradient(circle at 12% 14%, rgba(26, 100, 240, 0.07), transparent 42%),
            radial-gradient(circle at 88% 86%, rgba(37, 117, 252, 0.06), transparent 44%);
        }

        .cs-login-frame {
          width: 100%;
          max-width: 1080px;
          min-height: 620px;
          display: flex;
          background: var(--color-surface);
          border-radius: var(--radius-frame);
          overflow: hidden;
          border: 1px solid var(--color-border);
          box-shadow: var(--shadow-frame);
        }

        .cs-login-hero {
          position: relative;
          width: 44%;
          padding: 36px 40px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          background:
            radial-gradient(circle at 18% 92%, rgba(26, 100, 240, 0.09), transparent 46%),
            linear-gradient(180deg, #ffffff 0%, #f5f8ff 100%);
          border-right: 1px solid var(--color-border);
          overflow: hidden;
        }

        .cs-hero-accent-orb {
          position: absolute;
          right: -90px;
          bottom: -90px;
          width: 280px;
          height: 280px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(26, 100, 240, 0.12) 0%, rgba(26, 100, 240, 0) 72%);
          pointer-events: none;
        }

        .cs-login-hero-content {
          position: relative;
          z-index: 1;
        }

        .cs-brand {
          display: inline-flex;
          align-items: center;
          gap: 11px;
          margin-bottom: 64px;
        }

        .cs-brand-icon {
          width: 38px;
          height: 38px;
          border-radius: 10px;
          background: linear-gradient(135deg, #2575fc 0%, #1458e8 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 6px 14px -4px rgba(20, 88, 232, 0.45);
          flex-shrink: 0;
        }

        .cs-brand-name {
          font-size: 20px;
          font-weight: 700;
          letter-spacing: -0.025em;
          color: var(--color-text-main);
          line-height: 1;
        }

        .cs-status-pill {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px 12px;
          border-radius: var(--radius-pill);
          background: var(--color-primary-soft);
          border: 1px solid var(--color-primary-border);
          color: var(--color-primary);
          font-size: 12px;
          font-weight: 600;
          margin-bottom: 18px;
        }

        .cs-login-hero-title {
          margin: 0 0 14px;
          font-size: 34px;
          font-weight: 700;
          line-height: 1.2;
          letter-spacing: -0.03em;
          color: var(--color-text-main);
        }

        .cs-login-hero-subtitle {
          margin: 0 0 28px;
          font-size: 14px;
          font-weight: 400;
          line-height: 1.65;
          color: var(--color-text-muted);
          max-width: 360px;
        }

        .cs-chip-row {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }

        .cs-feature-chip {
          display: inline-flex;
          align-items: center;
          padding: 6px 12px;
          border-radius: var(--radius-pill);
          font-size: 12px;
          font-weight: 600;
          letter-spacing: -0.005em;
        }

        .cs-login-hero-footer {
          position: relative;
          z-index: 1;
          display: inline-flex;
          align-items: center;
          gap: 7px;
          margin-top: 32px;
          padding-top: 20px;
          border-top: 1px solid var(--color-border);
          font-size: 12px;
          font-weight: 500;
          color: var(--color-text-muted);
        }

        .cs-login-hero-footer svg {
          color: var(--color-primary);
        }

        .cs-login-panel {
          width: 56%;
          padding: 28px 44px 32px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          background: var(--color-surface);
        }

        .cs-login-topbar {
          display: flex;
          justify-content: flex-end;
          align-items: center;
          gap: 8px;
          font-size: 12px;
          color: var(--color-text-muted);
        }

        .cs-help-chip {
          appearance: none;
          background: var(--color-surface);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-pill);
          padding: 6px 13px;
          font-family: inherit;
          font-size: 12px;
          font-weight: 500;
          color: var(--color-text-secondary);
          cursor: pointer;
          transition: border-color 150ms ease, background-color 150ms ease, color 150ms ease;
        }

        .cs-help-chip:hover {
          background: var(--color-panel-tint);
          border-color: #cbd5e1;
          color: var(--color-text-main);
        }

        .cs-login-form-wrap {
          width: 100%;
          max-width: 410px;
          margin: 24px auto;
        }

        .cs-login-title {
          margin: 0 0 8px;
          font-size: 28px;
          font-weight: 700;
          line-height: 1.25;
          letter-spacing: -0.025em;
          text-align: center;
          color: var(--color-text-main);
        }

        .cs-login-subtitle {
          margin: 0 0 24px;
          font-size: 14px;
          line-height: 1.5;
          text-align: center;
          color: var(--color-text-muted);
        }

        .cs-role-switch {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 6px;
          padding: 5px;
          background: var(--color-canvas);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-card);
          margin-bottom: 22px;
        }

        .cs-role-btn {
          appearance: none;
          height: 38px;
          padding: 0 8px;
          border: 1px solid transparent;
          border-radius: 9px;
          background: transparent;
          color: var(--color-text-muted);
          font-family: inherit;
          font-size: 13px;
          font-weight: 600;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          white-space: nowrap;
          cursor: pointer;
          transition: background-color 160ms ease, color 160ms ease, box-shadow 160ms ease;
        }

        .cs-role-btn:hover {
          color: var(--color-text-main);
          background: rgba(255, 255, 255, 0.7);
        }

        .cs-role-btn.is-active {
          background: linear-gradient(135deg, #2575fc 0%, #1458e8 100%);
          color: #ffffff;
          box-shadow: 0 4px 12px -4px rgba(20, 88, 232, 0.55);
        }

        .cs-field-group {
          margin-bottom: 16px;
        }

        .cs-field-label {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 7px;
          font-size: 13px;
          font-weight: 600;
          color: var(--color-text-main);
        }

        .cs-role-badge {
          font-size: 11px;
          font-weight: 600;
          padding: 3px 9px;
          border-radius: var(--radius-pill);
          background: var(--color-primary-soft);
          color: var(--color-primary);
        }

        .cs-input-wrap {
          position: relative;
          display: flex;
          align-items: center;
        }

        .cs-input-icon {
          position: absolute;
          left: 13px;
          color: var(--color-text-subtle);
          display: flex;
          align-items: center;
          pointer-events: none;
        }

        .cs-input {
          width: 100%;
          height: 44px;
          padding: 0 42px 0 42px;
          font-family: inherit;
          font-size: 14px;
          font-weight: 500;
          color: var(--color-text-main);
          background: var(--color-surface);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-control);
          outline: none;
          box-shadow: var(--shadow-sm);
          transition: border-color 150ms ease, box-shadow 150ms ease;
        }

        .cs-input::placeholder {
          font-weight: 400;
          color: var(--color-text-subtle);
        }

        .cs-input:focus {
          border-color: var(--color-primary);
          box-shadow: 0 0 0 3px rgba(26, 100, 240, 0.14);
        }

        .cs-password-toggle {
          position: absolute;
          right: 6px;
          width: 32px;
          height: 32px;
          border: none;
          background: transparent;
          color: var(--color-text-subtle);
          border-radius: 7px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: color 150ms ease, background-color 150ms ease;
        }

        .cs-password-toggle:hover {
          color: var(--color-text-secondary);
          background: var(--color-canvas);
        }

        .cs-options-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin: 14px 0 22px;
          font-size: 13px;
        }

        .cs-remember-label {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          color: var(--color-text-secondary);
          font-weight: 500;
          cursor: pointer;
          user-select: none;
        }

        .cs-remember-label input {
          width: 15px;
          height: 15px;
          accent-color: var(--color-primary);
          cursor: pointer;
        }

        .cs-link-btn {
          appearance: none;
          border: none;
          background: transparent;
          padding: 0;
          font-family: inherit;
          font-size: 13px;
          font-weight: 600;
          color: var(--color-primary);
          cursor: pointer;
        }

        .cs-link-btn:hover {
          color: var(--color-primary-hover);
          text-decoration: underline;
        }

        .cs-alert {
          margin-bottom: 16px;
          padding: 10px 13px;
          border-radius: var(--radius-control);
          font-size: 13px;
          font-weight: 500;
          line-height: 1.45;
        }

        .cs-alert-error {
          background: var(--color-danger-bg);
          color: var(--color-danger);
        }

        .cs-alert-info {
          background: var(--color-primary-soft);
          color: var(--color-primary-hover);
          border: 1px solid var(--color-primary-border);
        }

        .cs-submit-btn {
          width: 100%;
          height: 46px;
          padding: 0 18px;
          border: none;
          border-radius: var(--radius-control);
          background: linear-gradient(135deg, #2575fc 0%, #1458e8 100%);
          color: #ffffff;
          font-family: inherit;
          font-size: 14px;
          font-weight: 700;
          letter-spacing: -0.01em;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          cursor: pointer;
          box-shadow: var(--shadow-primary);
          transition: filter 150ms ease, transform 80ms ease, box-shadow 150ms ease;
        }

        .cs-submit-btn:hover {
          filter: brightness(0.95);
          box-shadow: 0 8px 20px -6px rgba(20, 88, 232, 0.6);
        }

        .cs-submit-btn:active {
          transform: translateY(1px);
        }

        .cs-submit-btn:focus-visible {
          outline: none;
          box-shadow: 0 0 0 3px rgba(26, 100, 240, 0.3);
        }

        .cs-login-footer {
          text-align: center;
          font-size: 12px;
          color: var(--color-text-muted);
        }

        .cs-login-footer a {
          color: var(--color-primary);
          text-decoration: none;
          font-weight: 600;
        }

        .cs-login-footer a:hover {
          text-decoration: underline;
        }

        @media (max-width: 900px) {
          .cs-login-backdrop {
            padding: 16px;
          }

          .cs-login-frame {
            flex-direction: column;
            min-height: auto;
            max-width: 520px;
          }

          .cs-login-hero,
          .cs-login-panel {
            width: 100%;
          }

          .cs-login-hero {
            padding: 28px 24px;
            border-right: none;
            border-bottom: 1px solid var(--color-border);
          }

          .cs-brand {
            margin-bottom: 24px;
          }

          .cs-login-hero-title {
            font-size: 26px;
            margin-bottom: 10px;
          }

          .cs-login-hero-subtitle {
            margin-bottom: 18px;
          }

          .cs-login-hero-footer {
            display: none;
          }

          .cs-login-panel {
            padding: 24px;
          }

          .cs-login-topbar {
            justify-content: center;
          }
        }

        @media (max-width: 480px) {
          .cs-role-btn {
            font-size: 12px;
            gap: 4px;
            padding: 0 6px;
          }

          .cs-options-row {
            flex-direction: column;
            align-items: flex-start;
            gap: 10px;
          }
        }
      `}</style>

      <div className="cs-login-frame">
        <aside className="cs-login-hero">
          <div className="cs-hero-accent-orb" aria-hidden="true" />

          <div className="cs-login-hero-content">
            <CodeSparkLogo />

            <div>
              <span className="cs-status-pill">{content.badge}</span>
            </div>

            <h1 className="cs-login-hero-title">{content.heroTitle}</h1>
            <p className="cs-login-hero-subtitle">{content.heroSubtitle}</p>

            <div className="cs-chip-row">
              {content.chips.map((chip) => (
                <span
                  key={chip.label}
                  className="cs-feature-chip"
                  style={{ backgroundColor: chip.bg, color: chip.color }}
                >
                  {chip.label}
                </span>
              ))}
            </div>
          </div>

          <div className="cs-login-hero-footer">
            <ShieldDotIcon />
            <span>{content.portalNote}</span>
          </div>
        </aside>

        <main className="cs-login-panel">
          <div className="cs-login-topbar">
            <button
              type="button"
              className="cs-help-chip"
              onClick={() =>
                setHelperNotice(
                  'Need access help? Contact your hostel administrator with your User ID.'
                )
              }
            >
              Need help? Contact Admin
            </button>
            <span>or</span>
            <button
              type="button"
              className="cs-help-chip"
              onClick={() =>
                setHelperNotice(
                  'Support desk is available Monday–Saturday, 9:00 AM – 6:00 PM.'
                )
              }
            >
              Support
            </button>
          </div>

          <div className="cs-login-form-wrap">
            <h2 className="cs-login-title">Welcome!</h2>
            <p className="cs-login-subtitle">{content.formSubtitle}</p>

            <div className="cs-role-switch" role="tablist" aria-label="Select user role">
              <button
                type="button"
                role="tab"
                aria-selected={role === 'student'}
                className={`cs-role-btn ${role === 'student' ? 'is-active' : ''}`}
                onClick={() => handleRoleSwitch('student')}
              >
                <StudentIcon />
                <span>Student</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={role === 'manager'}
                className={`cs-role-btn ${role === 'manager' ? 'is-active' : ''}`}
                onClick={() => handleRoleSwitch('manager')}
              >
                <ManagerIcon />
                <span>Manager</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={role === 'admin'}
                className={`cs-role-btn ${role === 'admin' ? 'is-active' : ''}`}
                onClick={() => handleRoleSwitch('admin')}
              >
                <AdminIcon />
                <span>Admin</span>
              </button>
            </div>

            {error && (
              <div className="cs-alert cs-alert-error" role="alert">
                {error}
              </div>
            )}

            {helperNotice && !error && (
              <div className="cs-alert cs-alert-info" role="status">
                {helperNotice}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div className="cs-field-group">
                <label className="cs-field-label" htmlFor="cs-user-id">
                  <span>{content.idLabel}</span>
                  <span className="cs-role-badge">{content.label}</span>
                </label>
                <div className="cs-input-wrap">
                  <span className="cs-input-icon">
                    <UserIdIcon />
                  </span>
                  <input
                    id="cs-user-id"
                    name="userId"
                    type="text"
                    className="cs-input"
                    placeholder={content.idPlaceholder}
                    value={userId}
                    onChange={(e) => {
                      setUserId(e.target.value);
                      if (error) setError('');
                    }}
                    autoComplete="username"
                  />
                </div>
              </div>

              <div className="cs-field-group">
                <label className="cs-field-label" htmlFor="cs-password">
                  <span>Password</span>
                </label>
                <div className="cs-input-wrap">
                  <span className="cs-input-icon">
                    <LockIcon />
                  </span>
                  <input
                    id="cs-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    className="cs-input"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (error) setError('');
                    }}
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    className="cs-password-toggle"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    <EyeIcon visible={showPassword} />
                  </button>
                </div>
              </div>

              <div className="cs-options-row">
                <label className="cs-remember-label">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  <span>Remember this device</span>
                </label>
                <button
                  type="button"
                  className="cs-link-btn"
                  onClick={() =>
                    setHelperNotice(
                      `To reset your ${content.label} password, please contact the CodeSpark administrator.`
                    )
                  }
                >
                  Forgot password?
                </button>
              </div>

              <button type="submit" className="cs-submit-btn">
                <span>{content.buttonText}</span>
                <LoginArrowIcon />
              </button>
            </form>
          </div>

          <div className="cs-login-footer">
            Protected by secure encryption.{' '}
            <a
              href="#terms"
              onClick={(e) => {
                e.preventDefault();
                setHelperNotice('Terms of use are managed by your hostel administration.');
              }}
            >
              Terms
            </a>{' '}
            ·{' '}
            <a
              href="#privacy"
              onClick={(e) => {
                e.preventDefault();
                setHelperNotice('Your login details are kept confidential within the portal.');
              }}
            >
              Privacy policy
            </a>
          </div>
        </main>
      </div>
    </div>
  );
}
