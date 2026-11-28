"use client";

import type { FormEvent } from "react";
import { saveTripDetails, useTripDetails } from "./trip-details";

export function TripForm() {
  const preview = useTripDetails();

  function previewTrip(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const origin = String(fields.get("origin") ?? "").trim();
    const destination = String(fields.get("destination")).trim();
    if (destination) saveTripDetails({ origin, destination, arrival: String(fields.get("arrival")) });
  }

  return (
    <form className="tools-form" onSubmit={previewTrip}>
      <label>Starting point (optional) <input name="origin" placeholder="e.g. Vishwavidyalaya Metro" maxLength={100} /></label>
      <label>Destination <input name="destination" placeholder="e.g. GTB Nagar" maxLength={100} required /></label>
      <label>Expected arrival <input name="arrival" type="time" required /></label>
      <button type="submit" className="tool-button primary-tool">Preview trip</button>
      {preview && <p role="status">{preview.origin && <>{preview.origin} {"→"} </>}{preview.destination} · Arrival at {preview.arrival}</p>}
    </form>
  );
}
