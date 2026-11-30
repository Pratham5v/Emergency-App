import type { Metadata } from "next";
import type { ReactNode } from "react";
import "../../settings.css";
import "../../../trip/trip.css";
import "./receiver.css";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function ReceiverLayout({ children }: { children: ReactNode }) {
  return children;
}
