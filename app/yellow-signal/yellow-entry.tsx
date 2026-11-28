"use client";

import { useRouter } from "next/navigation";
import { formatCheckInTime, getYellowPhase, startYellowSignal, useYellowSignal } from "./session";

export function YellowSignalEntry() {
  const router = useRouter();
  const { session, now } = useYellowSignal();
  const phase = session?.confirmation ? "confirmed" :
    session && now !== null ? getYellowPhase(session, now) : null;
  const primaryText = !session ? "Check on me" : phase === "due" ? "Are you okay?" :
    phase === "missed" ? "Check-in missed" : phase === "confirmed" ? "Check-in confirmed" : "Check-in running";
  const description = !session ? "You can ask for help before you’re sure." :
    phase === "monitoring" && now !== null ? `Next check-in ${formatCheckInTime(session.checkInAt, now)}` :
    "Open your Yellow Signal session.";

  return (
    <button className="yellow-signal" type="button"
      onClick={() => { startYellowSignal(); router.push("/yellow-signal"); }}>
      <span className="yellow-signal-icon">
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor"
          strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="8" /><path d="M12 8v4l2.5 1.5" />
        </svg>
      </span>
      <span className="yellow-signal-copy">
        <span className="yellow-signal-label">Yellow Signal</span>
        <b>{primaryText}</b>
        <small>{description}</small>
      </span>
      <svg className="home-chevron" viewBox="0 0 24 24" aria-hidden="true" fill="none"
        stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="m9 6 6 6-6 6" />
      </svg>
    </button>
  );
}
