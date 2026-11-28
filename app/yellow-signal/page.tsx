import type { Metadata } from "next";
import { YellowSignal } from "./yellow-signal";
import "./yellow-signal.css";

export const metadata: Metadata = { title: "Yellow Signal" };

export default function YellowSignalPage() {
  return <YellowSignal />;
}
