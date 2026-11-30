import type { Metadata } from "next";
import { Suspense } from "react";
import { SosPracticeResult } from "./sos-practice-result";
import "../../settings.css";
import "../practice.css";

export const metadata: Metadata = { title: "SOS practice result" };

export default function SosPracticeResultPage() {
  return <Suspense fallback={null}><SosPracticeResult /></Suspense>;
}
