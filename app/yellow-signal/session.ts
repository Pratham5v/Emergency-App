import { useEffect, useState, useSyncExternalStore } from "react";

export const defaultCheckInMinutes = 3;
export const responseWindowMs = 60_000;

const intervalKey = "yellow-check-in-minutes";
const sessionKey = "yellow-safety-session";
const changeEvent = "yellow-signal-change";
const fallback = new Map<string, string>();

export type YellowSession = {
  intervalMinutes: number;
  checkInAt: number;
  lastCheckIn?: "on-time" | "late";
};

function subscribe(callback: () => void) {
  window.addEventListener(changeEvent, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(changeEvent, callback);
    window.removeEventListener("storage", callback);
  };
}

function storage(key: string) {
  return key === intervalKey ? window.localStorage : window.sessionStorage;
}

function read(key: string) {
  try {
    return storage(key).getItem(key);
  } catch {
    return fallback.get(key) ?? null;
  }
}

function write(key: string, value: string | null) {
  try {
    if (value === null) storage(key).removeItem(key);
    else storage(key).setItem(key, value);
  } catch {
    if (value === null) fallback.delete(key);
    else fallback.set(key, value);
  }
  window.dispatchEvent(new Event(changeEvent));
}

function readInterval() {
  const value = Number(read(intervalKey));
  return Number.isInteger(value) && value >= 1 && value <= 30 ? value : defaultCheckInMinutes;
}

export function useCheckInMinutes() {
  return useSyncExternalStore(subscribe, readInterval, () => defaultCheckInMinutes);
}

export function saveCheckInMinutes(value: number) {
  if (Number.isInteger(value) && value >= 1 && value <= 30) write(intervalKey, String(value));
}

function readSerializedSession() {
  return read(sessionKey);
}

function parseSession(raw: string | null): YellowSession | null {
  if (!raw) return null;
  try {
    const data = JSON.parse(raw) as (YellowSession & { confirmation?: YellowSession["lastCheckIn"] }) | null;
    if (data && Number.isInteger(data.intervalMinutes) && data.intervalMinutes >= 1 &&
      data.intervalMinutes <= 30 && Number.isFinite(data.checkInAt)) {
      if (data.confirmation && !data.lastCheckIn) {
        return {
          intervalMinutes: data.intervalMinutes,
          checkInAt: data.checkInAt + data.intervalMinutes * 60_000,
          lastCheckIn: data.confirmation,
        };
      }
      return data;
    }
  } catch {
    // An unreadable demo session can be replaced by a new one from Home.
  }
  return null;
}

function writeSession(session: YellowSession) {
  write(sessionKey, JSON.stringify(session));
}

export function startYellowSignal() {
  if (parseSession(readSerializedSession())) return;
  const intervalMinutes = readInterval();
  writeSession({ intervalMinutes, checkInAt: Date.now() + intervalMinutes * 60_000 });
}

export function confirmYellowCheckIn(session: YellowSession) {
  const now = Date.now();
  writeSession({
    intervalMinutes: session.intervalMinutes,
    checkInAt: now + session.intervalMinutes * 60_000,
    lastCheckIn: now >= session.checkInAt + responseWindowMs ? "late" : "on-time",
  });
}

export function endYellowSignal() {
  write(sessionKey, null);
}

export function getYellowSchedule(session: YellowSession, now: number): {
  phase: "monitoring" | "due" | "missed";
  checkInAt: number;
} {
  const elapsed = now - session.checkInAt;
  if (elapsed < 0) return { phase: "monitoring", checkInAt: session.checkInAt };

  const cycle = session.intervalMinutes * 60_000 + responseWindowMs;
  const currentCheckIn = session.checkInAt + Math.floor(elapsed / cycle) * cycle;
  if (now < currentCheckIn + responseWindowMs) return { phase: "due", checkInAt: currentCheckIn };
  return { phase: "missed", checkInAt: currentCheckIn + cycle };
}

export function formatCheckInTime(deadline: number, now: number) {
  const remaining = deadline - now;
  if (remaining < 60_000) return "In less than a minute";
  const minutes = Math.ceil(remaining / 60_000);
  return "In " + minutes + (minutes === 1 ? " minute" : " minutes");
}

export function useYellowSignal() {
  const raw = useSyncExternalStore(subscribe, readSerializedSession, () => null);
  const session = parseSession(raw);
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const active = parseSession(raw);
    if (!active) return;
    let timer: number;

    function update() {
      window.clearTimeout(timer);
      if (!active) return;
      const time = Date.now();
      setNow(time);
      const schedule = getYellowSchedule(active, time);
      const untilCheckIn = schedule.checkInAt - time;
      const next = schedule.phase === "due" ? untilCheckIn + responseWindowMs :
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
  }, [raw]);

  const schedule = session && now !== null ? getYellowSchedule(session, now) : null;
  return { session, now, schedule };
}
