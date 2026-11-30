import type { Metadata } from "next";
import { Suspense } from "react";
import { QuickContactFromUrl } from "../../../quick-contact/quick-contact";
import { SettingsHeader } from "../../settings-ui";
import "../../settings.css";
import "../practice.css";

export const metadata: Metadata = { title: "Practice Quick Contact" };

export default function PracticeQuickContactPage() {
  return (
    <main className="screen tools-screen settings-screen practice-screen">
      <SettingsHeader title="Practice Quick Contact" back backHref="/settings/practice" backLabel="Back to Practice Mode" />
      <p className="practice-intro">Choose a contact and try a call, a preset message, location sharing, or Push to Talk.</p>
      <p className="practice-notice">Practice alerts stay on this device.</p>
      <Suspense fallback={null}><QuickContactFromUrl practice /></Suspense>
    </main>
  );
}
