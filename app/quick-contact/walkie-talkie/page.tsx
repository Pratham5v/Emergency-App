import type { Metadata } from "next";
import { Suspense } from "react";
import { TabBar } from "../../tab-bar";
import { VoiceHeading } from "./voice-heading";
import { WalkieTalkie } from "./walkie-talkie";

export const metadata: Metadata = { title: "Walkie-talkie" };

export default function WalkieTalkiePage() {
  return (
    <main className="screen tools-screen">
      <Suspense fallback={<h1>Walkie-talkie</h1>}><VoiceHeading /></Suspense>
      <p className="tools-intro">Get someone’s attention with a short voice message.</p>
      <Suspense fallback={null}><WalkieTalkie /></Suspense>
      <TabBar current="/quick-contact" />
    </main>
  );
}
