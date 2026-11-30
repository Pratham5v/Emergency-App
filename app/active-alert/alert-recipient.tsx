"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import type { TrustedContact } from "../quick-contact/contacts";
import { TripIcon } from "../trip/trip-map";
import { useAlertDelivery } from "./alert-delivery";

const emptyRecipients: TrustedContact[] = [];
const deliverySteps = [0, 1_400, 3_000, 4_800, 6_400];
const deliveryTime = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit", second: "2-digit" });
const relativeTime = new Intl.RelativeTimeFormat("en", { style: "short" });

function formatDeliveryAge(age: number) {
  const minutes = Math.floor(age / 60_000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return relativeTime.format(-minutes, "minute");
  if (minutes < 1_440) return relativeTime.format(-Math.floor(minutes / 60), "hour");
  return relativeTime.format(-Math.floor(minutes / 1_440), "day");
}

function isPracticeAlert() {
  return new URLSearchParams(window.location.search).get("practice") === "1";
}

export function RedAlertMapLink() {
  const practice = useSearchParams().get("practice") === "1";
  return (
    <Link className="alert-map-link" href={practice ? "/trip?from=red&practice=1" : "/trip?from=red"} aria-label="Open map">
      <TripIcon name="pin" />
    </Link>
  );
}

function useCurrentAlertDelivery() {
  const [practice, setPractice] = useState<boolean | null>(null);
  useEffect(() => { setPractice(isPracticeAlert()); }, []);
  const delivery = useAlertDelivery(practice);
  return practice === null ? undefined : delivery;
}

export function useAlertRecipients() {
  return useCurrentAlertDelivery()?.recipients ?? emptyRecipients;
}

function getDeliveryStatus(contact: TrustedContact, first: TrustedContact, secondary: TrustedContact | undefined, step: number) {
  if (step === 0) return { label: "Sending…", changedAt: 0, pending: true };
  if (contact.id === first.id) {
    return step >= 2 ? { label: "Acknowledged", changedAt: deliverySteps[2] } : { label: "Sent", changedAt: deliverySteps[1] };
  }
  if (contact.id === secondary?.id) {
    if (step === 1) return { label: "Sending…", changedAt: 0, pending: true };
    if (step < 4) return { label: "Retrying…", changedAt: deliverySteps[2], pending: true };
    return { label: "Sent", changedAt: deliverySteps[4] };
  }
  return { label: "Sent", changedAt: deliverySteps[1] };
}

export function AlertRecipient() {
  const delivery = useCurrentAlertDelivery();
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!delivery?.recipients.length) return;
    const update = () => setElapsed(performance.now() - delivery.startedAt);
    update();
    const elapsed = performance.now() - delivery.startedAt;
    const timers = deliverySteps.filter(delay => delay > elapsed)
      .map(delay => window.setTimeout(update, Math.ceil(delay - elapsed)));
    const clock = window.setInterval(update, 1_000);
    return () => {
      timers.forEach(timer => window.clearTimeout(timer));
      window.clearInterval(clock);
    };
  }, [delivery]);

  const step = deliverySteps.findLastIndex(delay => elapsed >= delay);
  const recipients = delivery?.recipients ?? emptyRecipients;
  const [first] = recipients;
  const secondary = recipients.find(contact => contact.priority === "secondary" && contact.id !== first?.id);
  return (
    <>
      <div className="incident-hero">
        {delivery?.practice && <p className="incident-practice-label">Practice SOS</p>}
        <h1>{first ? ((delivery?.practice ? delivery.respondedAt !== undefined : step >= 3) ?
          <>{first.name} is<br />responding.</> : <>Alerting your<br />contacts.</>) : "Red Signal active"}</h1>
      </div>
      <section className="activity-entry" aria-label="Alert activity">
        {delivery && first ? (
          <ul className="incident-delivery-list">
            {recipients.map(contact => {
              const status = delivery.practice && contact.id === first.id && step >= 1 ?
                (delivery.acknowledgedAt === undefined ? { label: "Sent", changedAt: deliverySteps[1], pending: false } :
                  { label: "Acknowledged", changedAt: delivery.acknowledgedAt - delivery.startedAt, pending: false }) :
                getDeliveryStatus(contact, first, secondary, step);
              const timestamp = new Date(performance.timeOrigin + delivery.startedAt + status.changedAt);
              return (
                <li key={contact.id}>
                  <div className="incident-delivery-shortcuts">
                    <Link className="incident-delivery-contact" href={{
                      pathname: delivery.practice ? "/settings/practice/quick-contact" : "/quick-contact",
                      query: { contact: contact.id, ...(delivery.practice ? { from: "red" } : {}) },
                    }}>
                      {contact.name}
                      <TripIcon name="chevron" />
                    </Link>
                    <Link className="incident-delivery-voice" aria-label={`Push to talk with ${contact.name}`}
                      href={{ pathname: "/quick-contact/walkie-talkie", query: { from: "red", contact: contact.id, ...(delivery.practice ? { practice: "1" } : {}) } }}>
                      <TripIcon name="mic" />
                    </Link>
                  </div>
                  <span className="incident-delivery-result">
                    <span aria-live="polite" className={status.pending ? "incident-delivery-pending" : undefined}>
                      {status.pending && <span className="incident-delivery-spinner" aria-hidden="true" />}
                      {status.label}
                    </span>
                    {!status.pending && <time dateTime={timestamp.toISOString()} title={deliveryTime.format(timestamp)}>
                      {formatDeliveryAge(elapsed - status.changedAt)}
                    </time>}
                  </span>
                </li>
              );
            })}
          </ul>
        ) : delivery === null ? <p>No SOS has been sent.</p> : delivery && <p>No trusted contacts configured.</p>}
        {delivery?.practice && first && step >= 1 && <Link className="incident-receiver-link"
          href="/settings/practice/receiver?from=drill">See what {first.name} receives<TripIcon name="chevron" /></Link>}
      </section>
    </>
  );
}
