"use client";

import Link from "next/link";
import { useState } from "react";
import { EmergencyReadiness } from "../emergency-readiness";
import { contacts } from "../quick-contact/contacts";
import { useTripDetails } from "../trip/trip-details";
import {
  confirmYellowCheckIn,
  continueYellowSignal,
  endYellowSignal,
  formatCheckInTime,
  getYellowPhase,
  useYellowSignal,
} from "./session";

const [primary, backup] = contacts;
const defaultRoute = { origin: "Vishwavidyalaya", destination: "GTB Nagar", arrival: "18:54" };
const messages = ["Please text me", "Stay with me", "I feel unsafe"];
const icons = {
  clock: "M21 12a9 9 0 1 0-18 0 9 9 0 0 0 18 0zm-9-4v4l3 2",
  check: "m5 12 4 4L19 6",
  sos: "M8 3h8l5 5v8l-5 5H8l-5-5V8zM12 7v6m0 4h.01",
  mic: "M9 6a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zm-4 6a7 7 0 0 0 14 0m-7 7v3m-3 0h6",
  pin: "M19 10c0 4.5-7 10-7 10s-7-5.5-7-10a7 7 0 1 1 14 0zM10 10a2 2 0 1 0 4 0 2 2 0 0 0-4 0",
  trip: "M8.5 6H17a3 3 0 0 1 0 6H7a3 3 0 0 0 0 6h8.5M3.5 6a2.5 2.5 0 1 0 5 0 2.5 2.5 0 0 0-5 0m12 12a2.5 2.5 0 1 0 5 0 2.5 2.5 0 0 0-5 0",
} as const;

function Icon({ name }: { name: keyof typeof icons }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d={icons[name]} />
    </svg>
  );
}

function formatEta(arrival: string) {
  const [hours, minutes] = arrival.split(":").map(Number);
  return new Date(2000, 0, 1, hours, minutes).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

export function YellowSignal() {
  const { session, now } = useYellowSignal();
  const trip = useTripDetails() ?? defaultRoute;
  const [ended, setEnded] = useState(false);
  const [message, setMessage] = useState("");
  const phase = session?.confirmation ? "confirmed" :
    session && now !== null ? getYellowPhase(session, now) : null;
  const nextCheckIn = session && now !== null ? formatCheckInTime(session.checkInAt, now) : "";

  return (
    <main className="screen yellow-screen">
      <EmergencyReadiness />
      <header className="yellow-banner">
        <span className="yellow-banner-mark"><Icon name="clock" /></span>
        <h1>{session ? "Yellow Signal active" : ended ? "Yellow Signal ended" : "Yellow Signal is off"}</h1>
      </header>

      {!session ? (
        <>
          <p className="yellow-closed-summary">{ended ? "The check-in timer and location sharing have stopped." : "Start a safety check-in from Home."}</p>
          <div className="yellow-session-actions"><Link href="/" className="yellow-main-action">Back to Home</Link></div>
        </>
      ) : (
        <>
          <section className="yellow-check-in" aria-label="Safety check-in">
            {phase === "due" ? (
              <>
                <h2 aria-live="polite">Are you okay?</h2>
                <p>Please check in now. We’ll notify {primary.name} and {backup.name} if you don’t answer.</p>
              </>
            ) : phase === "missed" ? (
              <>
                <h2 aria-live="polite">Check-in missed</h2>
                <p>Alert sent to {primary.name} and {backup.name}, asking them to call you.</p>
              </>
            ) : phase === "confirmed" ? (
              <>
                <h2 aria-live="polite">Check-in confirmed</h2>
                <p>{session.confirmation === "late" ?
                  `${primary.name} and ${backup.name} were notified that you checked in.` :
                  "Continue monitoring or end Yellow Signal."}</p>
              </>
            ) : (
              <>
                <p className="yellow-check-in-label">Next safety check-in</p>
                <h2>{nextCheckIn || `In ${session.intervalMinutes} ${session.intervalMinutes === 1 ? "minute" : "minutes"}`}</h2>
                <p>We’ll ask if you’re okay. Check-ins repeat every {session.intervalMinutes} {session.intervalMinutes === 1 ? "minute" : "minutes"}.</p>
              </>
            )}
          </section>

          <div className="yellow-session-actions">
            {phase === "confirmed" ?
              <button className="yellow-main-action" type="button" onClick={() => continueYellowSignal(session.intervalMinutes)}>
                <Icon name="check" />Continue monitoring
              </button> :
              <button className="yellow-main-action" type="button" onClick={() => confirmYellowCheckIn(session)}>
                <Icon name="check" />{phase === "due" || phase === "missed" ? "I’m okay" : "Check in now"}
              </button>}
            <Link href="/sos-countdown?from=yellow" replace className="yellow-red-action">
              <Icon name="sos" />Activate Red SOS
            </Link>
          </div>

          <section className="yellow-context" aria-label="Session details">
            <div className="yellow-context-card yellow-contact-card">
              <span className="yellow-context-icon yellow-avatar" aria-hidden="true">{primary.name[0]}</span>
              <span><b>{primary.name} is with you</b><small>{primary.role}</small></span>
              <Link href="/quick-contact/walkie-talkie?from=yellow" className="yellow-push-to-talk">
                <Icon name="mic" />Push to talk
              </Link>
            </div>
            <div className="yellow-context-card">
              <span className="yellow-context-icon"><Icon name="trip" /></span>
              <span>
                <b>{trip.origin && <>{trip.origin} {"\u2192"} </>}{trip.destination}</b>
                <small>{trip.origin ? "Planned route" : "Trip destination"}</small>
              </span>
              <span className="yellow-eta">ETA <time dateTime={trip.arrival}>{formatEta(trip.arrival)}</time></span>
            </div>
            <div className="yellow-context-card">
              <span className="yellow-context-icon"><Icon name="pin" /></span>
              <span><b>{primary.name} can see your location</b><small>Shared until Yellow Signal ends</small></span>
            </div>
          </section>

          <section className="yellow-messages" aria-labelledby="yellow-messages-title">
            <h2 id="yellow-messages-title">Quick messages <small>To {primary.name}</small></h2>
            <div className="yellow-message-buttons">
              {messages.map(text => (
                <button key={text} type="button" onClick={() => setMessage(text)}>{text}</button>
              ))}
            </div>
            <p className="yellow-message-status" role="status">
              {message && `Sent to ${primary.name}: “${message}”`}
            </p>
          </section>
          <footer className="yellow-session-footer">
            <Link href="/">Back to Home</Link>
            <button type="button" onClick={() => { setEnded(true); endYellowSignal(); }}>End Yellow Signal</button>
          </footer>
        </>
      )}
    </main>
  );
}
