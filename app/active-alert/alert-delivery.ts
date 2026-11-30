import { useSyncExternalStore } from "react";
import { primaryContacts, type TrustedContact } from "../quick-contact/contacts";

export type AlertDelivery = {
  recipients: TrustedContact[];
  startedAt: number;
  practice: boolean;
  acknowledgedAt?: number;
  respondedAt?: number;
};

const alerts: { active?: AlertDelivery; practice?: AlertDelivery } = {};
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

function publish() {
  listeners.forEach(listener => listener());
}

export function rememberAlertRecipients(recipients: readonly TrustedContact[], practice: boolean) {
  alerts[practice ? "practice" : "active"] = {
    recipients: [...primaryContacts(recipients), ...recipients.filter(contact => contact.priority === "secondary")],
    startedAt: performance.now(),
    practice,
  };
  publish();
}

export function forgetAlertRecipients(practice: boolean) {
  delete alerts[practice ? "practice" : "active"];
  publish();
}

export function updatePracticeResponse(startedAt: number, action: "opened" | "responding") {
  const alert = alerts.practice;
  if (!alert || alert.startedAt !== startedAt) return;
  if (action === "opened" ? alert.acknowledgedAt !== undefined : alert.respondedAt !== undefined) return;
  const now = performance.now();
  alerts.practice = {
    ...alert,
    acknowledgedAt: alert.acknowledgedAt ?? now,
    ...(action === "responding" && { respondedAt: now }),
  };
  publish();
}

export function useAlertDelivery(practice: boolean | null) {
  return useSyncExternalStore(subscribe, () => practice === null ? null : alerts[practice ? "practice" : "active"] ?? null, () => null);
}
