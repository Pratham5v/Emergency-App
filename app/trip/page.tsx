import type { Metadata } from "next";
import { TabBar } from "../tab-bar";
import { TripForm } from "./trip-form";

export const metadata: Metadata = { title: "Plan a trip" };

export default function TripPage() {
  return (
    <main className="screen tools-screen">
      <h1>Plan a trip</h1>
      <p className="tools-intro">Preview your destination and expected arrival. This demo won’t track your location.</p>
      <TripForm />
      <TabBar current="/trip" />
    </main>
  );
}
