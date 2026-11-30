import type { Metadata } from "next";
import { Suspense } from "react";
import { IncomingSos } from "./incoming-sos";

export const metadata: Metadata = { title: "Incoming SOS" };

export default function ReceiverPage() {
  return <Suspense fallback={null}><IncomingSos /></Suspense>;
}
