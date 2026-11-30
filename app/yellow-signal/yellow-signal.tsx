"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { EmergencyReadiness } from "../emergency-readiness";
import { formatContactNames, primaryContacts } from "../quick-contact/contacts";
import { usePreferences } from "../settings/preferences";
import { useTripDetails } from "../trip/trip-details";
import {
  confirmYellowCheckIn,
  endYellowSignal,
  formatCheckInTime,
  useYellowSignal,
  startYellowSignal,
} from "./session";

const defaultRoute = { origin: "Vishwavidyalaya", destination: "GTB Nagar", arrival: "18:54" };
const messages = ["Please text me", "Stay with me", "I feel unsafe"];
const icons = {
  clock: "M21 12a9 9 0 1 0-18 0 9 9 0 0 0 18 0zm-9-4v4l3 2",
  check: "m5 12 4 4L19 6",
  sos: "M8 3h8l5 5v8l-5 5H8l-5-5V8zM12 7v6m0 4h.01",
  mic: "M9 6a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zm-4 6a7 7 0 0 0 14 0m-7 7v3m-3 0h6",
  pin: "M19 10c0 4.5-7 10-7 10s-7-5.5-7-10a7 7 0 1 1 14 0zM10 10a2 2 0 1 0 4 0 2 2 0 0 0-4 0",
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

export function YellowSignal({ practice = false }: { practice?: boolean }) {
  const { session, now, schedule } = useYellowSignal(practice);
  useEffect(() => {
    if (!practice) return;
    startYellowSignal(true);
    return () => endYellowSignal(true);
  }, [practice]);
  const { contacts, reminders } = usePreferences();
  const participants = session?.contacts ?? contacts;
  const primaries = primaryContacts(participants);
  const primary = formatContactNames(primaries);
  const recipients = formatContactNames(participants);
  const activeTrip = useTripDetails();
  const trip = practice ? defaultRoute : activeTrip;
  const [ended, setEnded] = useState(false);
  const [message, setMessage] = useState("");
  const phase = schedule?.phase;
  const nextCheckIn = schedule && now !== null ? formatCheckInTime(schedule.checkInAt, now) : "";

  return (
    <main className="screen yellow-screen">
      <EmergencyReadiness />
      <header className="yellow-banner">
        <span className="yellow-banner-mark"><Icon name="clock" /></span>
        <h1>{session ? (practice ? "Practice check-in" : "Yellow Signal active") : ended ? "Yellow Signal ended" : "Yellow Signal is off"}</h1>
      </header>

      {!session ? (
        <>
          <p className="yellow-closed-summary">{ended ? "The check-in timer and location sharing have stopped." : "Start a safety check-in from Home."}</p>
          <div className="yellow-session-actions">
            {practice && <button className="yellow-main-action" type="button" onClick={() => { setEnded(false); setMessage(""); startYellowSignal(true); }}>Try again</button>}
            <Link href={practice ? "/settings/practice" : "/"} className={practice ? undefined : "yellow-main-action"}>
              {practice ? "Back to Practice Mode" : "Back to Home"}
            </Link>
          </div>
        </>
      ) : (
        <>
          <section className="yellow-check-in" aria-label="Safety check-in">
            {phase === "due" ? (
              <>
                <h2 aria-live="polite">Are you okay?</h2>
                <p>{reminders && <strong>Safety reminder. </strong>}{practice ? "Check in within 10 seconds to practise responding on time." :
                  <>Please check in now. {recipients ? `We’ll notify ${recipients} if you don’t answer.` : "Add a trusted contact for future check-ins."}</>}</p>
              </>
            ) : phase === "missed" ? (
              <>
                <h2 aria-live="polite">Check-in missed</h2>
                <p>{practice ? `In a safety session, ${recipients} would be asked to call you. No practice alert is sent.` :
                  recipients ? `Alert sent to ${recipients}, asking them to call you.` : "No trusted contacts were selected for this session."}</p>
                <p>Next safety check-in {practice ? "in a few seconds" : nextCheckIn.toLowerCase()}.</p>
              </>
            ) : (
              <>
                <p className="yellow-check-in-label">Next safety check-in</p>
                <h2>{practice ? "In a few seconds" : nextCheckIn || `In ${session.intervalMinutes} ${session.intervalMinutes === 1 ? "minute" : "minutes"}`}</h2>
                <p>{session.lastCheckIn === "late" && recipients ?
                  (practice ? "Late check-in confirmed. In a safety session, your contacts would get an update." :
                    `${recipients} ${participants.length === 1 ? "was" : "were"} notified that you checked in.`) :
                  session.lastCheckIn ? "Check-in confirmed." : "We\u2019ll ask if you\u2019re okay."}</p>
              </>
            )}
          </section>

          <div className="yellow-session-actions">
            <button className="yellow-main-action" type="button" onClick={() => confirmYellowCheckIn(session, practice)}>
              <Icon name="check" />{phase === "due" || phase === "missed" ? "Check in" : "Check in now"}
            </button>
            <Link href={practice ? "/sos-countdown?practice=1" : "/sos-countdown?from=yellow"} replace className="yellow-red-action">
              <Icon name="sos" />Activate Red SOS
            </Link>
          </div>

          <section className="yellow-context" aria-label="Session details">
            <div className="yellow-contact-row">
              <span className="yellow-avatar" aria-hidden="true">{primary?.[0] ?? "–"}</span>
              <b>{primary ? `${primary} ${primaries.length > 1 ? "are" : "is"} with you` : "No primary contacts"}</b>
              {primary && <Link href={practice ? "/quick-contact/walkie-talkie?from=yellow&practice=1" : "/quick-contact/walkie-talkie?from=yellow"}
                className="yellow-push-to-talk" aria-label="Push to talk">
                <Icon name="mic" />
              </Link>}
            </div>
            <div className="yellow-location-section">
              {trip && <div className="yellow-route-row">
                <div>
                  <small>{practice ? "Practice route" : "Active journey"}</small>
                  <b>{trip.origin && <>{trip.origin} {"\u2192"} </>}{trip.destination}</b>
                </div>
                <span className="yellow-eta">ETA <time dateTime={trip.arrival}>{formatEta(trip.arrival)}</time></span>
              </div>}
              <div className="yellow-location-row">
                <b>{primary ? `${practice ? "Practice sharing with" : "Sharing location with"} ${primary}` : "Location sharing off"}</b>
                <Link className="alert-map-link" href={practice ? "/trip?from=yellow&practice=1" : "/trip?from=yellow"} aria-label="Open map">
                  <Icon name="pin" />
                </Link>
              </div>
            </div>
          </section>

          <section className="yellow-messages" aria-labelledby="yellow-messages-title">
            <h2 id="yellow-messages-title">Quick messages <small>{primary ? `To ${primary}` : "No recipient"}</small></h2>
            <div className="yellow-message-buttons">
              {messages.map(text => (
                <button key={text} type="button" disabled={!primary} onClick={() => setMessage(text)}>{text}</button>
              ))}
            </div>
            <p className="yellow-message-status" role="status">
              {message && `${practice ? "Practice message for" : "Sent to"} ${primary}: “${message}”`}
            </p>
          </section>
          <footer className="yellow-session-footer">
            <Link href={practice ? "/settings/practice" : activeTrip ? "/trip" : "/"}>{practice ? "Back to Practice Mode" : activeTrip ? "Back to Trip" : "Back to Home"}</Link>
            <button type="button" onClick={() => { setEnded(true); endYellowSignal(practice); }}>End Yellow Signal</button>
          </footer>
        </>
      )}
    </main>
  );
}
