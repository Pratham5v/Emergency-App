"use client";

import { primaryContacts } from "./quick-contact/contacts";
import { usePreferences } from "./settings/preferences";

export function EmergencyReadiness() {
  const { contacts } = usePreferences();
  return (
    <dl className="readiness" aria-label="Emergency readiness">
      <div className="needs">
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="M2 13v-2m4 2V8" />
          <path d="M10 13V5m4 8V2" stroke="#a0aaa0" />
        </svg>
        <div><dt>Connectivity</dt><dd>Weak signal</dd></div>
      </div>
      <div>
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="M13 6.5c0 3.3-5 7.5-5 7.5s-5-4.2-5-7.5a5 5 0 1 1 10 0Z" />
          <circle cx="8" cy="6.4" r="1.6" />
        </svg>
        <div><dt>Location</dt><dd>On</dd></div>
      </div>
      <div>
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <circle cx="6" cy="5" r="2.3" />
          <path d="M1.6 13v-1.2c0-1.7 1.5-2.9 4.4-2.9 1 0 1.8.1 2.5.4m1 2.1 1.4 1.4 3.4-3.5" />
        </svg>
        <div><dt>Contacts</dt><dd>{primaryContacts(contacts).length ? "Ready" : "Needs setup"}</dd></div>
      </div>
    </dl>
  );
}
