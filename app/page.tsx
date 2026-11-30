import Link from "next/link";
import { EmergencyReadiness } from "./emergency-readiness";
import { HomeTools } from "./home-tools";
import { TabBar } from "./tab-bar";
import { ActiveTripLink } from "./trip/active-trip-link";
import { YellowSignalEntry } from "./yellow-signal/yellow-entry";
import "./home.css";

export default function Home() {
  return (
    <main className="screen home-screen">
      <header className="top">
        <h1 className="name">Emergency app</h1>
        <button className="language" disabled><b>EN</b> Language</button>
      </header>

      <EmergencyReadiness />
      <ActiveTripLink />

      <div className="sos-area">
        <span className="ring" aria-hidden="true" />
        <Link className="sos" href="/sos-countdown" aria-label="SOS, start countdown">
          <strong>SOS</strong>
          <span>Alert trusted contacts</span>
        </Link>
      </div>

      <section className="immediate-help" aria-labelledby="immediate-help-title">
        <h2 id="immediate-help-title">Immediate help</h2>
        <button className="immediate-help-row is-call" type="button" disabled>
          <span className="immediate-help-icon">
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor"
              strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 16.5v3a2 2 0 0 1-2.2 2 18 18 0 0 1-8-2.9 18 18 0 0 1-5.4-5.4 18 18 0 0 1-2.9-8 2 2 0 0 1 2-2.2h3a2 2 0 0 1 2 1.7l.5 2.8a2 2 0 0 1-.6 2l-1.3 1.3a14 14 0 0 0 5.4 5.4l1.3-1.3a2 2 0 0 1 2-.6l2.8.5a2 2 0 0 1 1.4 1.7Z" />
            </svg>
          </span>
          <span><b>Call 112</b><small>Emergency services</small></span>
        </button>
        <HomeTools />
      </section>

      <YellowSignalEntry />
      <TabBar current="/" />
    </main>
  );
}
