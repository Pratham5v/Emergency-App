"use client";

import { useEffect, useState } from "react";
import { contacts, formatContactNames, primaryContacts, type TrustedContact } from "../quick-contact/contacts";
import { getPreferences } from "../settings/preferences";

const alertRecipients: { active?: TrustedContact[]; practice?: TrustedContact[] } = {};

export function rememberAlertRecipients(recipients: TrustedContact[], practice: boolean) {
  alertRecipients[practice ? "practice" : "active"] = recipients;
}

export function useAlertRecipients() {
  const [recipients, setRecipients] = useState(() => primaryContacts(contacts));
  useEffect(() => {
    const practice = new URLSearchParams(location.search).get("practice") === "1";
    setRecipients(alertRecipients[practice ? "practice" : "active"] ?? primaryContacts(getPreferences().contacts));
  }, []);
  return recipients;
}

export function AlertRecipient() {
  const recipients = useAlertRecipients();
  const [first] = recipients;
  const multiple = recipients.length > 1;

  return (
    <>
      <div className="incident-hero">
        <h1>{multiple ? <>Contacts are<br />responding.</> : first ? <>{first.name} is<br />responding.</> : "Red Signal active"}</h1>
      </div>
      <section className="activity-entry" aria-label="Alert activity">
        <p className="activity-title">{first ? `${formatContactNames(recipients)} acknowledged your alert` : "No primary contacts configured"}</p>
        {first && <p>Alert sent 6:43 PM · Acknowledged 6:44 PM</p>}
      </section>
    </>
  );
}
