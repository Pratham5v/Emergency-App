import type { Metadata } from "next";
import { TabBar } from "../tab-bar";
import { QuickContact } from "./quick-contact";

export const metadata: Metadata = { title: "Quick Contact" };

export default function QuickContactPage() {
  return (
    <main className="screen tools-screen">
      <h1>Quick Contact</h1>
      <QuickContact />
      <TabBar current="/quick-contact" />
    </main>
  );
}
