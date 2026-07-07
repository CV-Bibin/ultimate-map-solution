import React, { useEffect, useRef, useState } from 'react';
import './Doorway.css';

interface DoorwayProps {
  userName?: string;
  role?: string;
  isPunchedIn: boolean;
  onPunchIn: () => void;
  onStartTasks: () => void;
  onSwitchAccount: () => void;
  onOpenRating: () => void; // <-- NEW PROP ADDED
}

const MAX_OFFSET = 478;
const TIME_TO_SCAN = 1250;
const SHIFT_START_HOUR = 9;
const SHIFT_START_MINUTE = 0;

function pad(value: number) {
  return String(value).padStart(2, '0');
}

function formatTime(date: Date) {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function Doorway({
  userName = 'Synchro User',
  role = 'Office Member',
  isPunchedIn,
  onPunchIn,
  onStartTasks,
  onSwitchAccount,
  onOpenRating, // <-- ADDED HERE
}: DoorwayProps) {
  const [clock, setClock] = useState(new Date());
  const [scanning, setScanning] = useState(false);
  const [verified, setVerified] = useState(isPunchedIn);
  const [doorsOpen, setDoorsOpen] = useState(isPunchedIn);
  const [dashboardLive, setDashboardLive] = useState(isPunchedIn);
  const [status, setStatus] = useState(
    isPunchedIn ? 'Access Granted' : 'Hold finger to authenticate',
  );
  const [progress, setProgress] = useState(isPunchedIn ? 1 : 0);
  const [cursorVisible, setCursorVisible] = useState(false);
  const [cursor, setCursor] = useState({ x: 0, y: 0 });

  const rafRef = useRef<number | null>(null);
  const lastRef = useRef(0);
  const scanningRef = useRef(false);
  const verifiedRef = useRef(isPunchedIn);

  const initials = userName
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const shiftStart = new Date(clock);
  shiftStart.setHours(SHIFT_START_HOUR, SHIFT_START_MINUTE, 0, 0);
  const diffMinutes = Math.round((clock.getTime() - shiftStart.getTime()) / 60000);

  const arrival =
    diffMinutes < -10
      ? `${Math.abs(diffMinutes)} min early`
      : diffMinutes <= 5
        ? 'On time'
        : `${diffMinutes} min late`;

  const shiftMessage =
    diffMinutes < -10 ? 'Early arrival' : diffMinutes <= 5 ? 'Perfect timing' : 'Late punch-in';

  const arrivalTone =
    diffMinutes < -10 ? '#168a40' : diffMinutes <= 5 ? '#0071e3' : '#b86b00';

  useEffect(() => {
    const timer = window.setInterval(() => setClock(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    scanningRef.current = scanning;
  }, [scanning]);

  useEffect(() => {
    verifiedRef.current = verified;
  }, [verified]);

  useEffect(() => {
    if (!isPunchedIn) return;

    verifiedRef.current = true;
    setVerified(true);
    setDoorsOpen(true);
    setDashboardLive(true);
    setStatus('Access Granted');
    setProgress(1);
  }, [isPunchedIn]);

  const completeAccess = () => {
    verifiedRef.current = true;
    setVerified(true);
    setScanning(false);
    setProgress(1);
    setStatus('Access Granted');
    setCursorVisible(false);

    window.setTimeout(() => {
      setDoorsOpen(true);
    }, 650);

    window.setTimeout(() => {
      setDashboardLive(true);
      onPunchIn();
    }, 1450);
  };

  const animateScan = (timestamp: number) => {
    if (!lastRef.current) lastRef.current = timestamp;

    const delta = timestamp - lastRef.current;
    lastRef.current = timestamp;

    setProgress((current) => {
      let next = current;

      if (scanningRef.current && !verifiedRef.current) {
        next = current + delta / TIME_TO_SCAN;

        if (next >= 1) {
          completeAccess();
          return 1;
        }
      } else if (!scanningRef.current && current > 0 && !verifiedRef.current) {
        next = current - delta / (TIME_TO_SCAN / 2.2);
        if (next < 0) next = 0;
      }

      return next;
    });

    if (!verifiedRef.current) {
      rafRef.current = window.requestAnimationFrame(animateScan);
    }
  };

  const startScanning = () => {
    if (verified || scanning) return;

    setScanning(true);
    setCursorVisible(true);
    setStatus('Analyzing biometric pattern');
    lastRef.current = 0;

    if (!rafRef.current) {
      rafRef.current = window.requestAnimationFrame(animateScan);
    }
  };

  const stopScanning = () => {
    if (verified || !scanning) return;

    setScanning(false);
    setStatus('Hold finger to authenticate');
  };

  useEffect(() => {
    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <div
      className={[
        'doorway',
        scanning ? 'scanning' : '',
        verified ? 'verified' : '',
        doorsOpen ? 'doors-open' : '',
        dashboardLive ? 'dashboard-live' : '',
      ].join(' ')}
      onPointerMove={(event) => setCursor({ x: event.clientX, y: event.clientY })}
    >
      <div className="room-bg" />

      <section className="welcome-title">
        <span>Access Confirmed</span>
        <h1>
          Welcome
          <br />
          Back
        </h1>
      </section>

      <section className="dashboard-room">
        <div className="office-stage">
          <div className="floor-plane" />
          <div className="back-wall" />
          <div className="desk" />
          <div className="monitor" />

          <div className="room-panel one">
            <div className="panel-kicker">Punch In</div>
            <div className="panel-value">{formatTime(clock)}</div>
            <div className="panel-sub">Entry synced</div>
          </div>

          <div className="room-panel two">
            <div className="panel-kicker">Work</div>
            <div className="panel-value">2h</div>
            <div className="panel-sub">Minimum target</div>
          </div>

          <div className="room-panel three">
            <div className="panel-kicker">Study</div>
            <div className="panel-value">1 PDF</div>
            <div className="panel-sub">Daily PSC target</div>
          </div>
        </div>

        <div className="dashboard-actions">
          <button type="button" className="primary-start" onClick={onStartTasks}>
            Start Tasks
          </button>

          {/* <-- UPDATED BUTTON HERE: Now calls onOpenRating and says "Rating Tips" --> */}
          <button type="button" className="secondary-start" onClick={onOpenRating}>
            Rating Tips
          </button>
        </div>
      </section>

      <aside className="employee-card">
        <div className="label">Today’s Entry</div>

        <div className="person-row">
          <div className="avatar">{initials}</div>
          <div>
            <div className="person-name">{userName}</div>
            <div className="person-role">{role}</div>
          </div>
        </div>

        <div className="arrival" style={{ color: arrivalTone }}>
          <span className="status-dot" />
          <span>{arrival}</span>
        </div>

        <div className="side-meta">
          <div>
            <div className="meta-value">09:00</div>
            <div className="meta-name">Entry Rule</div>
          </div>
          <div>
            <div className="meta-value">{formatTime(clock)}</div>
            <div className="meta-name">Now</div>
          </div>
        </div>

        <div className="entry-note">
          Complete work, study, quiz, then punch out through EOD.
        </div>

        <div className="actions">
          <button className="action-btn" type="button" onClick={onSwitchAccount}>
            Switch User
          </button>
        </div>
      </aside>

      <aside className="clock-minimal">
        <div className="label">Office Clock</div>
        <div className="clock-time">
          <span>
            {pad(clock.getHours())}:{pad(clock.getMinutes())}
          </span>
          <span className="clock-sec">:{pad(clock.getSeconds())}</span>
        </div>

        <div className="clock-date">
          {clock.toLocaleDateString('en-IN', {
            weekday: 'long',
            day: '2-digit',
            month: 'long',
          })}
        </div>

        <div className="shift-message">{shiftMessage}</div>
        <div className="muted">Punch-in scanner active</div>
      </aside>

      <div className="door door-left" />
      <div className="door door-right" />
      <div className="center-seam" />
      <div className="handle handle-left" />
      <div className="handle handle-right" />

      <section
        className="access-card"
        onPointerEnter={() => !verified && setCursorVisible(true)}
        onPointerLeave={() => !scanning && setCursorVisible(false)}
      >
        <div className="brand-text">Identity Verification</div>
        <div className="access-title">Secure Entry</div>

        <div className="led-row">
          <span className="led" />
          <span className="led" />
          <span className="led" />
        </div>

        <div className="scanner-wrap">
          <svg className="progress-ring" viewBox="0 0 176 176">
            <circle className="track" cx="88" cy="88" r="76" />
            <circle
              className="fill"
              cx="88"
              cy="88"
              r="76"
              style={{ strokeDashoffset: MAX_OFFSET - progress * MAX_OFFSET }}
            />
          </svg>

          <button
            className="scanner-pad"
            type="button"
            aria-label="Hold to punch entry"
            onPointerDown={startScanning}
            onPointerUp={stopScanning}
            onPointerCancel={stopScanning}
            onKeyDown={(event) => {
              if (event.code === 'Space' || event.code === 'Enter') {
                event.preventDefault();
                startScanning();
              }
            }}
            onKeyUp={(event) => {
              if (event.code === 'Space' || event.code === 'Enter') {
                event.preventDefault();
                stopScanning();
              }
            }}
          >
            <span className="scan-line" />
            <svg className="fingerprint" viewBox="0 0 24 24">
              <path d="M8.1 21.22C6.71 19.24 5.89 16.82 5.89 14.22C5.89 10.84 8.63 8.11 12 8.11C15.37 8.11 18.11 10.84 18.11 14.22" />
              <path d="M18.44 20.31C18.33 20.32 18.22 20.33 18.11 20.33C14.73 20.33 12 17.59 12 14.22" />
              <path d="M13.27 22C10.68 20.38 8.95 17.5 8.95 14.22C8.95 12.53 10.31 11.16 12 11.16C13.69 11.16 15.05 12.53 15.05 14.22C15.05 15.91 16.42 17.27 18.11 17.27C19.79 17.27 21.16 15.91 21.16 14.22C21.16 9.16 17.06 5.05 12 5.05C6.94 5.05 2.84 9.16 2.84 14.22C2.84 15.35 2.97 16.45 3.2 17.5" />
              <path d="M20.53 5.86C18.44 3.5 15.4 2 12 2C8.6 2 5.56 3.5 3.47 5.86" />
            </svg>
          </button>
        </div>

        <div className="status-text">{status}</div>

        <div className="entry-targets">
          <span>2h work</span>
          <span>1 PDF</span>
          <span>Daily quiz</span>
        </div>
      </section>

      <div
        className="finger-cursor"
        style={{
          opacity: cursorVisible ? 1 : 0,
          transform: `translate(${cursor.x - 32}px, ${cursor.y - 32}px)`,
        }}
      >
        <svg viewBox="0 0 24 24">
          <path d="M8.1 21.22C6.71 19.24 5.89 16.82 5.89 14.22C5.89 10.84 8.63 8.11 12 8.11C15.37 8.11 18.11 10.84 18.11 14.22" />
          <path d="M18.44 20.31C18.33 20.32 18.22 20.33 18.11 20.33C14.73 20.33 12 17.59 12 14.22" />
          <path d="M13.27 22C10.68 20.38 8.95 17.5 8.95 14.22C8.95 12.53 10.31 11.16 12 11.16C13.69 11.16 15.05 12.53 15.05 14.22C15.05 15.91 16.42 17.27 18.11 17.27C19.79 17.27 21.16 15.91 21.16 14.22C21.16 9.16 17.06 5.05 12 5.05C6.94 5.05 2.84 9.16 2.84 14.22C2.84 15.35 2.97 16.45 3.2 17.5" />
          <path d="M20.53 5.86C18.44 3.5 15.4 2 12 2C8.6 2 5.56 3.5 3.47 5.86" />
        </svg>
      </div>
    </div>
  );
}