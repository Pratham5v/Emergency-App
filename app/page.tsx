import Link from "next/link";
import { DemoNote } from "./demo-note";

export default function Home() {
  return (
    <main className="screen">
      <header className="top">
        <span className="name">Emergency app</span>
        <button className="language" disabled><b>EN</b> Language</button>
      </header>

      <dl className="readiness" aria-label="Sample emergency readiness">
        <div className="needs">
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M2 13v-2m4 2V8" />
            <path d="M10 13V5m4 8V2" stroke="#a0aaa0" />
          </svg>
          <div><dt>Connectivity</dt><dd>Weak signal</dd></div>
        </div>
        <div>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M13 6.5c0 3.3-5 7.5-5 7.5s-5-4.2-5-7.5a5 5 0 1 1 10 0Z" />
            <circle cx="8" cy="6.4" r="1.6" />
          </svg>
          <div><dt>Location</dt><dd>On</dd></div>
        </div>
        <div>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <circle cx="6" cy="5" r="2.3" />
            <path d="M1.6 13v-1.2c0-1.7 1.5-2.9 4.4-2.9 1 0 1.8.1 2.5.4m1 2.1 1.4 1.4 3.4-3.5" />
          </svg>
          <div><dt>Contacts</dt><dd>Ready</dd></div>
        </div>
      </dl>

      <h1 className="hero">You can ask for help before you’re sure.</h1>
      <div className="sos-area">
        <span className="ring" aria-hidden="true" />
        <Link className="sos" href="/sos-countdown" aria-label="SOS, start five-second countdown">
          <strong>SOS</strong>
          <span>Alert trusted contacts</span>
        </Link>
      </div>

      <div className="options">
        <button className="option" disabled>
          <span className="dot hot" aria-hidden="true" />
          <span><b>Call 112</b><small>Emergency services</small></span>
          <span className="arrow" aria-hidden="true">↗</span>
        </button>
        <button className="option check" disabled>
          <span className="check-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <circle cx="12" cy="12" r="8" /><path d="M12 8v4l2.5 1.5" />
            </svg>
          </span>
          <span className="check-copy">
            <span className="check-label">Yellow Signal</span>
            <b>Check on me</b>
            <small>Set a timer for someone to check in</small>
          </span>
          <span className="arrow" aria-hidden="true">›</span>
        </button>
      </div>

      <footer className="bottom">
        <button disabled>Nearby help</button>
        <button disabled>Plan a trip</button>
        <button disabled>Practice</button>
      </footer>
      <DemoNote />
    </main>
  );
}
