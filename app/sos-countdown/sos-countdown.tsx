"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { defaults, getPreferences } from "../settings/preferences";
import { rememberAlertRecipients } from "../active-alert/alert-recipient";
import { formatContactNames } from "../quick-contact/contacts";
import { endYellowSignal, getYellowContacts } from "../yellow-signal/session";

export function SosCountdown() {
  const router = useRouter();
  const finished = useRef(false);
  const recipients = useRef(defaults.contacts);
  const [remaining, setRemaining] = useState(defaults.sosSeconds);
  const [details, setDetails] = useState({ name: formatContactNames(defaults.contacts), message: defaults.sosMessage });
  const [callPreview, setCallPreview] = useState(false);
  const [practice, setPractice] = useState(false);

  const finish = useCallback((destination: "/" | "/active-alert") => {
    if (finished.current) return;
    finished.current = true;
    const params = new URLSearchParams(window.location.search);
    const fromYellow = params.get("from") === "yellow";
    const practice = params.get("practice") === "1";
    if (fromYellow && !practice && destination === "/active-alert") endYellowSignal();
    if (destination === "/active-alert") {
      rememberAlertRecipients(recipients.current, practice);
      router.replace(practice ? "/active-alert?practice=1" : destination);
    } else {
      router.replace(practice ? "/settings/practice/sos-result?outcome=cancelled" : fromYellow ? "/yellow-signal" : "/");
    }
  }, [router]);

  useEffect(() => {
    const options = getPreferences();
    const params = new URLSearchParams(location.search);
    const isPractice = params.get("practice") === "1";
    const fromYellow = params.get("from") === "yellow";
    const selected = (!isPractice && fromYellow ? getYellowContacts() : undefined) ?? options.contacts;
    const contacts = isPractice && !selected.length ? defaults.contacts : selected;
    setPractice(isPractice);
    recipients.current = [...contacts];
    const name = formatContactNames(recipients.current);
    setDetails({ name, message: options.sosMessage });
    setRemaining(options.sosSeconds);
    const countdownMs = options.sosSeconds * 1000;
    const deadline = performance.now() + countdownMs;

    const update = () => {
      if (finished.current) return;
      setRemaining(Math.max(0, Math.ceil((deadline - performance.now()) / 1000)));
    };

    const refresh = window.setInterval(update, 100);
    const expiry = window.setTimeout(() => {
      setRemaining(0);
      finish("/active-alert");
    }, countdownMs);

    return () => {
      window.clearInterval(refresh);
      window.clearTimeout(expiry);
    };
  }, [finish]);

  return (
    <main className="screen countdown-screen">
      <header className="countdown-banner">
        <span aria-hidden="true" />
        {practice ? "Practice SOS countdown" : "Red Signal countdown"}
      </header>

      <div className="countdown-body">
        <h1>Sending SOS in</h1>
        <div className="countdown-dial" role="timer" aria-label="Seconds until SOS">
          <span>{remaining}</span>
        </div>
        <p>{details.name ? (practice ? `Practice alert for ${details.name}. No alert is sent.` :
          `${details.name} will receive your SOS and last known location.`) : "No trusted contacts are configured."}</p>
        <p className="countdown-message">{details.message}</p>
      </div>

      <div className="countdown-actions" aria-label="Countdown actions">
        <p className="countdown-call-status" role="status">
          {callPreview ? (practice ? "Practice 112 call selected. The countdown is still running." : "Calling 112. The SOS countdown is still running.") : null}
        </p>
        <button type="button" className="countdown-send" onClick={() => finish("/active-alert")}>
          Send now
        </button>
        <div className="countdown-secondary">
          <button type="button" className="countdown-cancel" onClick={() => finish("/")}>Cancel</button>
          <button type="button" className="countdown-call" onClick={() => setCallPreview(true)}>Call 112</button>
        </div>
      </div>
    </main>
  );
}
