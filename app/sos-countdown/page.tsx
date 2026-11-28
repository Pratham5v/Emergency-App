import type { Metadata } from "next";
import { SosCountdown } from "./sos-countdown";
import "./countdown.css";

export const metadata: Metadata = { title: "SOS countdown" };

export default function CountdownPage() {
  return <SosCountdown />;
}
