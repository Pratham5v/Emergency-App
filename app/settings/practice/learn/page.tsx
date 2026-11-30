import type { Metadata } from "next";
import { SettingsHeader } from "../../settings-ui";
import { SignalGuide } from "./signal-guide";
import "../../settings.css";
import "../practice.css";

export const metadata: Metadata = { title: "Learn which signal to use" };

export default function LearnSignalPage() {
  return (
    <main className="screen tools-screen settings-screen practice-screen">
      <SettingsHeader title="Learn which signal to use" back backHref="/settings/practice" backLabel="Back to Practice Mode" />
      <SignalGuide />
    </main>
  );
}
