"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { contacts } from "../quick-contact/contacts";
import { quickMessages, sosCountdownSeconds } from "../safety-options";
import { saveCheckInMinutes, useCheckInMinutes } from "../yellow-signal/session";

const icons = {
  people: "M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2m19 0v-2a4 4 0 0 0-3-3.9M5.5 7a4 4 0 1 0 8 0 4 4 0 0 0-8 0M17 3.2a4 4 0 0 1 0 7.6",
  bell: "M18 8a6 6 0 1 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12a2.2 2.2 0 0 0 4 0",
  location: "M19 10c0 4.5-7 10-7 10s-7-5.5-7-10a7 7 0 1 1 14 0zM10 10a2 2 0 1 0 4 0 2 2 0 0 0-4 0",
  voice: "M9 6a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zm-4 6a7 7 0 0 0 14 0m-7 7v3m-3 0h6",
  practice: "M3 7a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3zm7 1.5 5 3.5-5 3.5z",
  bolt: "m13 2-8 12h6l-1 8 9-12h-7z",
  language: "M3 6h12m-6-3v3m4 0c-1 6-5 9-10 12m2-9c2 4 5 5 8 7m1 5 4-10 4 10m-7-3h6",
  chevron: "m9 6 6 6-6 6",
} as const;

function Icon({ name }: { name: keyof typeof icons }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d={icons[name]} />
    </svg>
  );
}

const preferences = [
  { id: "contacts", icon: "people", label: "Trusted contacts", summary: contacts.map(({ name, role }) => `${name} · ${role === "Primary contact" ? "primary" : "backup"}`).join(", ") },
  { id: "alerts", icon: "bell", label: "Alerts & messages", summary: `${sosCountdownSeconds}-second SOS countdown · ${quickMessages.length} quick messages` },
  { id: "activation", icon: "bolt", label: "Activation", summary: "On-screen SOS" },
  { id: "privacy", icon: "voice", label: "Recording & privacy", summary: "Audio recording off" },
  { id: "accessibility", icon: "language", label: "Language & accessibility", summary: "English · Device text size" },
] as const;

type Preference = typeof preferences[number]["id"];
type Panel = Preference | "location" | "notifications" | "practice";

const detail: Record<Preference, ReactNode> = {
  contacts: <><ul>{contacts.map(contact => <li key={contact.id}>{contact.name} · {contact.role}</li>)}</ul><p>These contacts appear in Quick Contact and your safety alerts.</p></>,
  alerts: <><p>SOS waits {sosCountdownSeconds} seconds. Quick Contact uses these messages:</p><ul>{quickMessages.map(message => <li key={message}>{message}</li>)}</ul></>,
  activation: <p>Tap SOS on Home to start the countdown. Screen-free gestures and Bluetooth triggers aren’t available.</p>,
  privacy: <p>Audio recording is off by default. Location sharing is limited to the contacts you select.</p>,
  accessibility: <p>English is selected. You can adjust text size using your device or browser settings.</p>,
};

export function SettingsOverview() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [notifications, setNotifications] = useState(false);
  const checkInMinutes = useCheckInMinutes();
  const [checkIn, setCheckIn] = useState<"idle" | "prompt" | "done">("idle");

  function openPanel(next: Panel) {
    setPanel(next);
    setCheckIn("idle");
  }

  useEffect(() => {
    if (panel && !dialog.current?.open) dialog.current?.showModal();
  }, [panel]);

  function saveInterval(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    saveCheckInMinutes(Number(fields.get("checkInMinutes")));
    dialog.current?.close();
  }

  const checks = [
    { id: "location", icon: "location", label: "Location access", state: "Allowed" },
    { id: "contacts", icon: "people", label: "Trusted contacts", state: `${contacts.length} set` },
    { id: "notifications", icon: "bell", label: "Notifications", state: notifications ? "On" : "Off" },
  ] as const;

  const title = preferences.find(item => item.id === panel)?.label ??
    (panel === "location" ? "Location access" : panel === "notifications" ? "Notifications" : "Practice Mode");

  return (
    <>
      <section className="settings-checklist" aria-labelledby="safety-check-title">
        <div className="settings-check-heading">
          <h2 id="safety-check-title">Safety check</h2>
          <span className={notifications ? "settings-checked" : "settings-attention"} role="status">
            {notifications ? "Checks complete" : "1 needs attention"}
          </span>
        </div>
        {checks.map(({ id, icon, label, state }) => (
          <button className="settings-check-row" type="button" key={id} aria-haspopup="dialog"
            onClick={() => openPanel(id)}>
            <Icon name={icon} />
            <span>{label}</span>
            <b className={state === "Off" ? "settings-attention" : undefined}>{state}</b>
            <Icon name="chevron" />
          </button>
        ))}
      </section>

      <button className="settings-practice" type="button" aria-haspopup="dialog"
        onClick={() => openPanel("practice")}>
        <span className="settings-practice-icon"><Icon name="practice" /></span>
        <span><b>Practice Mode</b><small>Rehearse SOS, check-ins and Walkie-talkie</small></span>
        <Icon name="chevron" />
      </button>

      <section className="settings-preferences" aria-label="Preferences">
        {preferences.map(({ id, icon, label, summary }) => (
          <button className="settings-preference" type="button" key={id} aria-haspopup="dialog"
            onClick={() => openPanel(id)}>
            <Icon name={icon} />
            <span><b>{label}</b><small>{id === "alerts" ? `${sosCountdownSeconds}-second SOS · Yellow every ${checkInMinutes} min` : summary}</small></span>
            <Icon name="chevron" />
          </button>
        ))}
      </section>

      <dialog className="app-dialog settings-dialog" ref={dialog} onClose={() => setPanel(null)} aria-labelledby="settings-dialog-title">
        <h2 id="settings-dialog-title">{title}</h2>
        {panel === "practice" ? (
          <>
            <p>Rehearse without sending calls or alerts.</p>
            <div className="settings-dialog-actions">
              <Link href="/sos-countdown" className="tool-button primary-tool" onClick={() => dialog.current?.close()}>Practice SOS</Link>
              {checkIn === "idle" && <button type="button" onClick={() => setCheckIn("prompt")}>Practice a check-in</button>}
              {checkIn === "prompt" && <><p role="status">Safety check-in. Are you okay?</p><button type="button" onClick={() => setCheckIn("done")}>I’m okay</button></>}
              {checkIn === "done" && <p role="status">Check-in complete. No alert was sent.</p>}
              <p>Use a short voice message to get someone’s attention. Move to a call for the conversation.</p>
              <Link href="/quick-contact/walkie-talkie" className="tool-button" onClick={() => dialog.current?.close()}>Practice Walkie-talkie</Link>
            </div>
          </>
        ) : panel === "location" ? (
          <p>Location access is allowed.</p>
        ) : panel === "notifications" ? (
          <>
            <p>Set your preference for safety reminders.</p>
            <div className="settings-dialog-actions">
              <button type="button" className="dialog-primary" onClick={() => {
                setNotifications(current => !current);
                dialog.current?.close();
              }}>{notifications ? "Turn off notifications" : "Turn on notifications"}</button>
            </div>
          </>
        ) : panel === "alerts" ? (
          <>
            {detail.alerts}
            <form onSubmit={saveInterval}>
              <label>
                Yellow Signal check-in interval (minutes)
                <input name="checkInMinutes" type="number" min={1} max={30} step={1} required defaultValue={checkInMinutes} />
              </label>
              <small>Applies the next time you start Yellow Signal.</small>
              <button type="submit" className="dialog-primary">Save check-in interval</button>
            </form>
          </>
        ) : panel && detail[panel]}
        <form method="dialog"><button type="submit">Close</button></form>
      </dialog>
    </>
  );
}
