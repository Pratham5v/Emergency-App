"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { sosCountdownSeconds } from "../safety-options";
import { endYellowSignal } from "../yellow-signal/session";

const countdownMs = sosCountdownSeconds * 1000;

export function SosCountdown() {
  const router = useRouter();
  const finished = useRef(false);
  const [remaining, setRemaining] = useState(sosCountdownSeconds);
  const [callPreview, setCallPreview] = useState(false);

  const finish = useCallback((destination: "/" | "/active-alert") => {
    if (finished.current) return;
    finished.current = true;
    const fromYellow = new URLSearchParams(window.location.search).get("from") === "yellow";
    if (fromYellow && destination === "/active-alert") endYellowSignal();
    router.replace(fromYellow && destination === "/" ? "/yellow-signal" : destination);
  }, [router]);

  useEffect(() => {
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
        Red Signal countdown
      </header>

      <div className="countdown-body">
        <h1>Sending SOS in</h1>
        <div className="countdown-dial" role="timer" aria-label="Seconds until SOS">
          <span>{remaining}</span>
        </div>
        <p>Aditi will receive your SOS and last known location.</p>
      </div>

      <div className="countdown-actions" aria-label="Countdown actions">
        <p className="countdown-call-status" role="status">
          {callPreview ? "Calling 112. The SOS countdown is still running." : null}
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
