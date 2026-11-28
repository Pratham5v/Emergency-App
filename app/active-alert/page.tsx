import type { Metadata } from "next";
import { AlertActions } from "./alert-actions";
import "./incident.css";

export const metadata: Metadata = { title: "Active alert" };

export default function ActiveAlert() {
  return (
    <main className="screen incident">
      <header className="top">
        <span className="incident-brand">Emergency app</span>
        <span className="incident-status">
          <span className="dot hot" aria-hidden="true" />Alert active
        </span>
      </header>

      <div className="incident-hero">
        <p className="signal-tag">Red Signal</p>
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
      <p className="demo-note">Prototype · No calls, alerts or recording</p>
    </main>
  );
}
