import type { Metadata } from "next";
import Link from "next/link";
import { TabBar } from "../tab-bar";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <main className="screen tools-screen">
      <h1>Settings</h1>
      <section aria-labelledby="practice-title">
        <h2 id="practice-title">Practice Mode</h2>
        <p>Try the SOS countdown and Walkie-talkie in the demo.</p>
        <Link href="/sos-countdown" className="tool-button primary-tool">Practice SOS</Link>
        <Link href="/quick-contact/walkie-talkie" className="tool-button">Practice Walkie-talkie</Link>
      </section>
      <TabBar current="/settings" />
    </main>
  );
}
