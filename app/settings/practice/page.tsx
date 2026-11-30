import type { Metadata } from "next";
import Link from "next/link";
import { SettingsHeader, SettingsIcon, type SettingsIconName } from "../settings-ui";
import "../settings.css";
import "./practice.css";

export const metadata: Metadata = { title: "Practice Mode" };

const drills = [
  {
    title: "Red Signal", icon: "bolt", tone: "red",
    description: "Use this in an emergency. Rehearse starting SOS and following the alert as it reaches your contacts.",
    action: "Practice SOS", href: "/settings/practice/drill/red",
  },
  {
    title: "Yellow Signal", icon: "clock", tone: "yellow",
    description: "Use this when you feel unsafe or unsure. Rehearse sharing your location and responding to a safety check-in.",
    action: "Practice Yellow Signal", href: "/settings/practice/drill/yellow",
  },
  {
    title: "Quick Contact", icon: "people",
    description: "Reach someone you trust by call, preset message, location sharing, or Push to Talk.",
    note: "Use Push to Talk to get someone’s attention. Switch to a call for a conversation.",
    action: "Practice Quick Contact", href: "/settings/practice/quick-contact",
  },
] satisfies { title: string; icon: SettingsIconName; tone?: string; description: string; note?: string; action: string; href: string }[];

export default function PracticePage() {
  return (
    <main className="screen tools-screen settings-screen practice-screen">
      <SettingsHeader title="Practice Mode" back />
      <p className="practice-intro">You might go months without needing this app. A short rehearsal now helps you know where to tap and what to expect when you need it most.</p>
      <p className="practice-notice"><SettingsIcon name="shield" />Practice alerts stay on this device.</p>
      <nav className="practice-resources" aria-label="Practice resources">
        <Link className="practice-guidelines-link" href="/settings/practice/learn">
          <SettingsIcon name="practice" />Learn which signal to use<SettingsIcon name="chevron" />
        </Link>
        <Link className="practice-guidelines-link" href="/settings/practice/guidelines">
          <SettingsIcon name="note" />Guidelines<SettingsIcon name="chevron" />
        </Link>
        <Link className="practice-guidelines-link" href="/settings/practice/receiver">
          <SettingsIcon name="people" />See what your contacts receive<SettingsIcon name="chevron" />
        </Link>
      </nav>
      <div className="practice-drills">
        {drills.map(drill => (
          <section className="practice-drill" key={drill.title}>
            <h2 data-tone={drill.tone}><SettingsIcon name={drill.icon} />{drill.title}</h2>
            <p>{drill.description}</p>
            {drill.note && <p className="practice-drill-note">{drill.note}</p>}
            <Link className="practice-drill-link" href={drill.href}>{drill.action}<SettingsIcon name="chevron" /></Link>
          </section>
        ))}
      </div>
    </main>
  );
}
