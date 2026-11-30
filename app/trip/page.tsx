import type { Metadata } from "next";
import { Suspense } from "react";
import { TripFlow, TripHome } from "./trip-flow";
import "./trip.css";

export const metadata: Metadata = { title: "Trip" };

export default function TripPage() {
  return (
    <Suspense fallback={<TripHome />}>
      <TripFlow />
    </Suspense>
  );
}
