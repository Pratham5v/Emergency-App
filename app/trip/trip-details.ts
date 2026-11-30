import { useSyncExternalStore } from "react";

export const travelModes = ["Metro", "Cab / Auto", "Bus", "Walking"] as const;
export type TravelMode = typeof travelModes[number];
export type TripDetails = {
  origin: string;
  destination: string;
  arrival: string;
  mode: TravelMode;
  line: string;
  direction: string;
  boarding: string;
  exit: string;
  plate: string;
  platePhoto: File | null;
  busRoute: string;
};

export const sampleTrip: TripDetails = {
  origin: "Vishwavidyalaya Metro",
  destination: "GTB Nagar Metro",
  arrival: "18:45",
  mode: "Metro",
  line: "Yellow Line",
  direction: "Samaypur Badli",
  boarding: "Vishwavidyalaya",
  exit: "GTB Nagar",
  plate: "",
  platePhoto: null,
  busRoute: "",
};

type Journey = { trip: TripDetails; status: "active" | "arrived" | "ended" };
type TripState = { draft: TripDetails; reviewed: boolean; journey: Journey | null };
const initialState: TripState = { draft: sampleTrip, reviewed: false, journey: null };
let state = initialState;
const listeners = new Set<() => void>();

function subscribe(callback: () => void) {
  listeners.add(callback);
  return () => { listeners.delete(callback); };
}

function write(next: TripState) {
  state = next;
  listeners.forEach(listener => listener());
}

export function saveTripDraft(draft: TripDetails) {
  write({ ...state, draft, reviewed: false });
}

export function reviewTrip(draft: TripDetails) {
  write({ ...state, draft, reviewed: true });
}

export function startTrip() {
  if (!state.reviewed || state.journey) return;
  write({ ...state, journey: { trip: state.draft, status: "active" } });
}

export function finishTrip(status: "arrived" | "ended") {
  if (state.journey?.status !== "active") return;
  write({ ...state, draft: sampleTrip, reviewed: false, journey: { trip: state.journey.trip, status } });
}

export function closeTrip() {
  if (state.journey?.status !== "active") write(initialState);
}

export function useTripState() {
  return useSyncExternalStore(subscribe, () => state, () => initialState);
}

export function formatArrival(arrival: string) {
  const [hours, minutes] = arrival.split(":").map(Number);
  const hour = hours % 12 || 12;
  return hour + ":" + String(minutes).padStart(2, "0") + (hours < 12 ? " AM" : " PM");
}

export function useTripDetails() {
  const { journey } = useTripState();
  return journey?.status === "active" ? journey.trip : null;
}
