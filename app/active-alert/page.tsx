import type { Metadata } from "next";
import { Suspense } from "react";
import { EmergencyReadiness } from "../emergency-readiness";
import { AlertRecipient, RedAlertMapLink } from "./alert-recipient";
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

      <AlertRecipient />

      <div className="incident-location">
        <div><p>Last location shared · <time dateTime="18:42">6:42 PM</time></p><b>Vishwavidyalaya Metro</b></div>
        <Suspense fallback={null}><RedAlertMapLink /></Suspense>
      </div>

      <div className="incident-recording">
        <b><span className="dot hot" aria-hidden="true" />Audio recording</b>
        <time dateTime="PT38S">00:38</time>
      </div>

      <AlertActions />
    </main>
  );
}
