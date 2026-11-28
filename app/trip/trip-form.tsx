"use client";

import { useState, type FormEvent } from "react";

export function TripForm() {
  const [preview, setPreview] = useState<{ destination: string; arrival: string } | null>(null);

  function previewTrip(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const destination = String(fields.get("destination")).trim();
    if (destination) setPreview({ destination, arrival: String(fields.get("arrival")) });
  }

  return (
    <form className="tools-form" onSubmit={previewTrip}>
      <label>Destination <input name="destination" placeholder="e.g. Vishwavidyalaya Metro" maxLength={100} required /></label>
      <label>Expected arrival <input name="arrival" type="time" required /></label>
      <button type="submit" className="tool-button primary-tool">Preview trip</button>
      {preview && <p role="status">{preview.destination} · Arrival at {preview.arrival}</p>}
    </form>
  );
}
