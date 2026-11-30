import { useEffect, useState, useSyncExternalStore } from "react";
import type { TrustedContact } from "../quick-contact/contacts";
import { defaults, getPreferences } from "../settings/preferences";

export const defaultCheckInMinutes = 3;
export const responseWindowMs = 60_000;
const practiceResponseWindowMs = 10_000;

export type YellowSession = {
  intervalMinutes: number;
  checkInAt: number;
  contacts?: TrustedContact[];
  responseWindow?: number;
  practice?: boolean;
  lastCheckIn?: "on-time" | "late";
};

let intervalMinutes = defaultCheckInMinutes;
let activeSession: YellowSession | null = null;
let practiceSession: YellowSession | null = null;
const listeners = new Set<() => void>();

function subscribe(callback: () => void) {
  listeners.add(callback);
  return () => { listeners.delete(callback); };
}

function readInterval() { return intervalMinutes; }
function readActiveSession() { return activeSession; }
function readPracticeSession() { return practiceSession; }

export function useCheckInMinutes() {
  return useSyncExternalStore(subscribe, readInterval, () => defaultCheckInMinutes);
}

export function saveCheckInMinutes(value: number) {
  if (!Number.isInteger(value) || value < 1 || value > 30) return;
  intervalMinutes = value;
  listeners.forEach(listener => listener());
}

export function getYellowContacts() {
  return activeSession?.contacts;
}

function writeSession(session: YellowSession | null, practice = false) {
  if (practice) practiceSession = session;
  else activeSession = session;
  listeners.forEach(listener => listener());
}

export function startYellowSignal(practice = false) {
  if (!practice && activeSession) return;
  const intervalMinutes = readInterval();
  const options = getPreferences();
  writeSession({ intervalMinutes, checkInAt: Date.now() + (practice ? 5000 : intervalMinutes * 60_000),
    practice, contacts: practice && !options.contacts.length ? defaults.contacts : options.contacts,
    responseWindow: practice ? practiceResponseWindowMs : options.responseSeconds * 1000 }, practice);
}

export function confirmYellowCheckIn(session: YellowSession, practice = false) {
  const now = Date.now();
  writeSession({
    ...session,
    checkInAt: now + (practice ? 5000 : session.intervalMinutes * 60_000),
    lastCheckIn: now >= session.checkInAt + (session.responseWindow ?? responseWindowMs) ? "late" : "on-time",
  }, practice);
}

export function endYellowSignal(practice = false) {
  writeSession(null, practice);
}

export function getYellowSchedule(session: YellowSession, now: number): {
  phase: "monitoring" | "due" | "missed";
  checkInAt: number;
} {
  const elapsed = now - session.checkInAt;
  if (elapsed < 0) return { phase: "monitoring", checkInAt: session.checkInAt };

  const response = session.responseWindow ?? responseWindowMs;
  const cycle = (session.practice ? 5000 : session.intervalMinutes * 60_000) + response;
  const currentCheckIn = session.checkInAt + Math.floor(elapsed / cycle) * cycle;
  if (now < currentCheckIn + response) return { phase: "due", checkInAt: currentCheckIn };
  return { phase: "missed", checkInAt: currentCheckIn + cycle };
}

export function formatCheckInTime(deadline: number, now: number) {
  const remaining = deadline - now;
  if (remaining < 60_000) return "In less than a minute";
  const minutes = Math.ceil(remaining / 60_000);
  return "In " + minutes + (minutes === 1 ? " minute" : " minutes");
}

export function useYellowSignal(practice = false) {
  const session = useSyncExternalStore(subscribe, practice ? readPracticeSession : readActiveSession, () => null);
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const active = session;
    if (!active) return;
    let timer: number;

    function update() {
      window.clearTimeout(timer);
      if (!active) return;
      const time = Date.now();
      setNow(time);
      const schedule = getYellowSchedule(active, time);
      const untilCheckIn = schedule.checkInAt - time;
      const next = schedule.phase === "due" ? untilCheckIn + (active.responseWindow ?? responseWindowMs) :
        untilCheckIn > 60_000 ? untilCheckIn % 60_000 || 60_000 :
        untilCheckIn === 60_000 ? 1 : untilCheckIn;
      timer = window.setTimeout(update, next);
    }

    update();
    window.addEventListener("focus", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("focus", update);
      document.removeEventListener("visibilitychange", update);
    };
  }, [session]);

  const schedule = session && now !== null ? getYellowSchedule(session, now) : null;
  return { session, now, schedule };
}
