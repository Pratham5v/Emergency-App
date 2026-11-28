import type { Metadata } from "next";
import { EmergencyReadiness } from "../emergency-readiness";
import { AlertActions } from "./alert-actions";
import "./incident.css";

export const metadata: Metadata = { title: "Active alert" };

export default function ActiveAlert() {
  return (
    <main className="screen incident">
      <EmergencyReadiness />
      <header className="incident-banner">
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M8 3h8l5 5v8l-5 5H8l-5-5V8zM12 7v6m0 4h.01" />
        </svg>
        <strong>Red Signal active</strong>
      </header>

      <div className="incident-hero">
        <h1>Aditi is<br />responding.</h1>
      </div>

      <section className="activity-entry" aria-label="Alert activity">
        <p className="activity-title">Aditi acknowledged your alert</p>
        <p>Alert sent 6:43 PM · Acknowledged 6:44 PM</p>
      </section>

      <div className="incident-location">
        <div><p>Last location shared</p><b>Vishwavidyalaya Metro</b></div>
        <time dateTime="18:42">6:42 PM</time>
      </div>

      <div className="incident-recording">
        <b><span className="dot hot" aria-hidden="true" />Audio recording</b>
        <time dateTime="PT38S">00:38</time>
      </div>

      <AlertActions />
    </main>
  );
}
