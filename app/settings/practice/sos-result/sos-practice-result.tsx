"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { SettingsHeader } from "../../settings-ui";

export function SosPracticeResult() {
  const outcome = useSearchParams().get("outcome");
  const cancelled = outcome === "cancelled";
  const completed = cancelled || outcome === "ended";

  return (
    <main className="screen tools-screen settings-screen practice-screen">
      <SettingsHeader title={cancelled ? "Countdown cancelled" : completed ? "SOS practice complete" : "Practice SOS"}
        back backHref="/settings/practice" backLabel="Back to Practice Mode" />
      <p className="practice-intro">{cancelled ? "You stopped the countdown before the practice alert started." :
        completed ? "You started a practice SOS and used the safety control to end the alert." :
        "Rehearse starting, cancelling, and ending an SOS."}</p>
      <p className="practice-notice">Practice alerts stay on this device.</p>
      <Link href="/sos-countdown?practice=1" className="settings-action settings-action-primary practice-back">{completed ? "Try again" : "Start practice"}</Link>
      <Link href="/settings/practice" className="practice-drill-link">Back to Practice Mode</Link>
    </main>
  );
}
