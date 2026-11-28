import { useSyncExternalStore } from "react";

type TripDetails = { origin?: string; destination: string; arrival: string };
const storageKey = "emergency-trip-details";
const changeEvent = "emergency-trip-changed";
let inMemory: string | null = null;

function read() {
  try {
    return window.sessionStorage.getItem(storageKey);
  } catch {
    return inMemory;
  }
}

function subscribe(callback: () => void) {
  window.addEventListener(changeEvent, callback);
  return () => window.removeEventListener(changeEvent, callback);
}

export function saveTripDetails(trip: TripDetails) {
  const serialized = JSON.stringify(trip);
  try {
    window.sessionStorage.setItem(storageKey, serialized);
  } catch {
    inMemory = serialized;
  }
  window.dispatchEvent(new Event(changeEvent));
}

export function useTripDetails(): TripDetails | null {
  const serialized = useSyncExternalStore(subscribe, read, () => null);
  if (!serialized) return null;
  try {
    const trip = JSON.parse(serialized) as TripDetails | null;
    return trip && (trip.origin === undefined || typeof trip.origin === "string") &&
      typeof trip.destination === "string" && trip.destination.trim() &&
      typeof trip.arrival === "string" && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(trip.arrival) ? trip : null;
  } catch {
    return null;
  }
}
