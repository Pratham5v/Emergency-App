import type { Metadata } from "next";
import { YellowSignal } from "../../yellow-signal/yellow-signal";
import "../../yellow-signal/yellow-signal.css";

export const metadata: Metadata = { title: "Practice a check-in" };

export default function PracticeCheckInPage() {
  return <YellowSignal practice />;
}
