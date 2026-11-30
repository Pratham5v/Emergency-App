import type { Metadata } from "next";
import { Suspense } from "react";
import { ReceiverIncident } from "./receiver-incident";

export const metadata: Metadata = { title: "Practice SOS incident" };

export default function ReceiverIncidentPage() {
  return <Suspense fallback={null}><ReceiverIncident /></Suspense>;
}
