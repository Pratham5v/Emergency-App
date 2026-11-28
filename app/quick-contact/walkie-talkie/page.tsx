import type { Metadata } from "next";
import Link from "next/link";
import { TabBar } from "../../tab-bar";
import { WalkieTalkie } from "./walkie-talkie";

export const metadata: Metadata = { title: "Walkie-talkie" };

export default function WalkieTalkiePage() {
  return (
    <main className="screen tools-screen">
      <Link href="/quick-contact" className="tool-back">← Quick Contact</Link>
      <h1>Walkie-talkie</h1>
      <p className="tools-intro">Get someone’s attention with a short voice message.</p>
      <WalkieTalkie />
      <TabBar current="/quick-contact" />
    </main>
  );
}
