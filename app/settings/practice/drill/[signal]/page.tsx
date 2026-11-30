import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SettingsHeader, SettingsIcon } from "../../../settings-ui";
import "../../../settings.css";
import "../../practice.css";

const briefings = {
  red: {
    title: "Practice SOS",
    description: "Use Red Signal in an emergency.",
    heading: "What you’ll rehearse",
    steps: [
      "Activate SOS.",
      "See how the countdown gives you time to cancel.",
      "Follow alert delivery to primary and secondary contacts.",
      "See how your last known location is shared.",
      "Find the separate Call 112 action.",
    ],
    start: "Start SOS practice",
    href: "/sos-countdown?practice=1",
  },
  yellow: {
    title: "Practice Yellow Signal",
    description: "Use Yellow Signal when you feel unsafe or unsure and want someone to check in on you.",
    heading: "What you’ll experience",
    steps: [
      "Simulated location sharing with your primary contacts.",
      "The safety check-in prompt.",
      "A 10-second window to respond during practice.",
      "Confirmation when you check in on time.",
      "Who would be notified if you miss the check-in.",
    ],
    start: "Start Yellow Signal practice",
    href: "/settings/practice-check-in",
  },
} as const;

type BriefingPageProps = { params: Promise<{ signal: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(briefings).map(signal => ({ signal }));
}

export async function generateMetadata({ params }: BriefingPageProps): Promise<Metadata> {
  const { signal } = await params;
  return { title: signal === "red" ? briefings.red.title : briefings.yellow.title };
}

export default async function BriefingPage({ params }: BriefingPageProps) {
  const { signal } = await params;
  if (signal !== "red" && signal !== "yellow") notFound();
  const briefing = briefings[signal];
  const List = signal === "red" ? "ol" : "ul";

  return (
    <main className="screen tools-screen settings-screen practice-screen">
      <SettingsHeader title={briefing.title} back backHref="/settings/practice" backLabel="Back to Practice Mode" />
      <p className="practice-intro">{briefing.description}</p>
      <section className="practice-brief" aria-labelledby="practice-brief-heading">
        <h2 id="practice-brief-heading">{briefing.heading}</h2>
        <List className="practice-brief-list">
          {briefing.steps.map(step => <li key={step}>{step}</li>)}
        </List>
      </section>
      <p className="practice-notice"><SettingsIcon name="shield" />Practice alerts stay on this device.</p>
      <Link className="settings-action settings-action-primary practice-start" href={briefing.href}>
        {briefing.start}<SettingsIcon name="chevron" />
      </Link>
    </main>
  );
}
