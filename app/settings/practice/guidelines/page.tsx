import type { Metadata } from "next";
import Link from "next/link";
import { SettingsHeader, SettingsIcon, type SettingsIconName } from "../../settings-ui";
import "../../settings.css";
import "../practice.css";

export const metadata: Metadata = { title: "Practice guidelines" };

const guidelines = [
  {
    title: "Make the app easy to open", icon: "location",
    description: "Put the app somewhere easy to find on your Home Screen. Add a Lock Screen shortcut if your phone supports one for this app.",
  },
  {
    title: "Learn your phone’s Emergency SOS shortcut", icon: "bolt",
    description: "Check your phone’s Emergency SOS settings for its button shortcut. Some supported phones in India use three quick presses of the power button. The sequence varies by device. This shortcut uses your phone’s emergency system.",
    sources: true,
  },
  {
    title: "Agree on a plan with trusted contacts", icon: "people",
    description: "Add a primary and a secondary contact, check their numbers, and agree on what they should do if they receive an SOS or a missed check-in.",
  },
  {
    title: "Check your permissions", icon: "shield",
    description: "Review location and notification access in Safety check before relying on them.",
  },
] satisfies { title: string; description: string; icon: SettingsIconName; sources?: boolean }[];

export default function PracticeGuidelines() {
  return (
    <main className="screen tools-screen settings-screen practice-screen">
      <SettingsHeader title="Guidelines" back backHref="/settings/practice" backLabel="Back to Practice Mode" />
      {guidelines.map(guide => (
        <section className="practice-drill" key={guide.title}>
          <h2><SettingsIcon name={guide.icon} />{guide.title}</h2>
          <p>{guide.description}</p>
          {guide.sources && <div className="practice-sources">
            <a href="https://support.google.com/android/answer/9319337">Android guidance</a>
            <a href="https://support.apple.com/en-in/guide/iphone/iph3c99374c/ios">iPhone guidance</a>
            <a href="https://www.pib.gov.in/PressReleasePage.aspx?PRID=1565023&amp;lang=2&amp;reg=3">India emergency guidance</a>
          </div>}
        </section>
      ))}
      <Link className="settings-action settings-action-primary practice-back" href="/settings">Open Safety check</Link>
    </main>
  );
}
