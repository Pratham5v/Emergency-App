"use client";

import Link from "next/link";
import { formatArrival, useTripDetails } from "./trip-details";
import { TripIcon } from "./trip-map";

export function ActiveTripLink() {
  const trip = useTripDetails();
  if (!trip) return null;

  return (
    <Link className="home-trip-status" href="/trip">
      <TripIcon name="pin" />
      <span>
        <strong>Trip active</strong>
        <small>{trip.destination} · ETA <time dateTime={trip.arrival}>{formatArrival(trip.arrival)}</time></small>
      </span>
      <TripIcon name="chevron" />
    </Link>
  );
}
