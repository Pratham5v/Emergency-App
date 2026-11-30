import type { Metadata } from "next";
import { Suspense } from "react";
import { TabBar } from "../tab-bar";
import { QuickContactFromUrl } from "./quick-contact";

export const metadata: Metadata = { title: "Quick Contact" };

export default function QuickContactPage() {
  return (
    <main className="screen tools-screen">
      <h1>Quick Contact</h1>
      <Suspense fallback={null}><QuickContactFromUrl /></Suspense>
      <TabBar current="/quick-contact" />
    </main>
  );
}
