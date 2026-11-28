import { useSyncExternalStore } from "react";
import { contacts, type TrustedContact } from "../quick-contact/contacts";
import { quickMessages, sosCountdownSeconds } from "../safety-options";

export const defaults = {
  contacts: [...contacts] as TrustedContact[],
  sosSeconds: sosCountdownSeconds,
  responseSeconds: 60,
  sosMessage: "I need help. Please call me and check my last known location.",
  messages: [...quickMessages] as string[],
  reminders: false,
  language: "en" as "en" | "hi",
  largeText: false,
};

export type Preferences = typeof defaults;
let preferences: Preferences = defaults;
const listeners = new Set<() => void>();

function subscribe(callback: () => void) {
  listeners.add(callback);
  return () => { listeners.delete(callback); };
}

export function getPreferences() {
  return preferences;
}

export function usePreferences() {
  return useSyncExternalStore(subscribe, getPreferences, () => defaults);
}

export function savePreferences(changes: Partial<Preferences>) {
  preferences = { ...preferences, ...changes };
  listeners.forEach(listener => listener());
}
