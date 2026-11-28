import { useSyncExternalStore } from "react";

type TripDetails = { origin?: string; destination: string; arrival: string };
let details: TripDetails | null = null;
const listeners = new Set<() => void>();

function subscribe(callback: () => void) {
  listeners.add(callback);
  return () => { listeners.delete(callback); };
}

function read() {
  return details;
}

export function saveTripDetails(trip: TripDetails) {
  details = trip;
  listeners.forEach(listener => listener());
}

export function useTripDetails() {
  return useSyncExternalStore(subscribe, read, () => null);
}
