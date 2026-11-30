"use client";

import { useState, type FormEvent } from "react";
import { formatContactNames, primaryContacts } from "../../quick-contact/contacts";
import { saveCheckInMinutes, useCheckInMinutes } from "../../yellow-signal/session";
import { savePreferences, usePreferences } from "../preferences";
import { SettingsIcon, SettingsSheet, type SettingsIconName } from "../settings-ui";

type Field = "sos" | "interval" | "response" | "sosMessage" | number;

const timing = [
  { id: "sos", label: "SOS countdown", icon: "bolt", unit: "seconds", min: 3, max: 15 },
  { id: "interval", label: "Yellow check-in", icon: "clock", unit: "minutes", min: 1, max: 30 },
  { id: "response", label: "Response window", icon: "bell", unit: "seconds", min: 15, max: 180 },
] as const;

export function AlertsEditor() {
  const { contacts, sosSeconds, responseSeconds, sosMessage, messages } = usePreferences();
  const interval = useCheckInMinutes();
  const [field, setField] = useState<Field | null>(null);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const primaries = primaryContacts(contacts);
  const primary = formatContactNames(primaries) || "No primary contacts";
  const recipients = formatContactNames(contacts) || "No trusted contacts";
  const values = { sos: sosSeconds, interval, response: responseSeconds };
  const timingField = timing.find(item => item.id === field);
  const title = timingField?.label ?? (field === "sosMessage" ? "SOS message" : typeof field === "number" ? `Quick message ${field + 1}` : null);

  function edit(next: Field) {
    setError("");
    setField(next);
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = String(new FormData(event.currentTarget).get("value") ?? "").trim();
    if (!value) {
      setError("Enter a value before saving.");
      return;
    }
    if (timingField) {
      const secondsOrMinutes = Number(value);
      if (!Number.isInteger(secondsOrMinutes) || secondsOrMinutes < timingField.min || secondsOrMinutes > timingField.max) {
        setError(`Enter a value from ${timingField.min} to ${timingField.max}.`);
        return;
      }
      if (field === "interval") saveCheckInMinutes(secondsOrMinutes);
      else if (field === "sos") savePreferences({ sosSeconds: secondsOrMinutes });
      else savePreferences({ responseSeconds: secondsOrMinutes });
    } else if (field === "sosMessage") savePreferences({ sosMessage: value });
    else if (typeof field === "number") savePreferences({ messages: messages.map((message, index) => index === field ? value : message) });
    setStatus(`${title} saved.`);
    setField(null);
  }

  const deliveryRules: { title: string; value: string; icon: SettingsIconName }[] = [
    { title: "Red SOS", value: recipients, icon: "bolt" },
    { title: "Yellow Signal starts", value: primary, icon: "shield" },
    { title: "Missed check-in", value: recipients, icon: "clock" },
  ];

  return (
    <div className="settings-content alerts-settings">
      <section aria-label="Alert timing" className="settings-group">
        {timing.map(item => (
          <button className="settings-value-row" type="button" key={item.id} onClick={() => edit(item.id)} aria-haspopup="dialog">
            <SettingsIcon name={item.icon} /><span>{item.label}</span>
            <b>{item.id === "interval" ? `Every ${interval} min` : `${values[item.id]} sec`}</b><SettingsIcon name="chevron" />
          </button>
        ))}
      </section>
      <p className="settings-live" role="status">{status}</p>
      <section className="settings-section" aria-labelledby="settings-quick-messages">
        <h2 id="settings-quick-messages">Quick messages</h2>
        <div className="settings-message-grid">
          {messages.map((message, index) => (
            <button className="settings-message-tile" type="button" key={index} onClick={() => edit(index)}
              aria-label={`Edit quick message ${index + 1}: ${message}`} aria-haspopup="dialog">
              <SettingsIcon name="note" /><span>{message}</span><SettingsIcon name="pencil" />
            </button>
          ))}
        </div>
      </section>
      <section className="settings-section" aria-labelledby="settings-delivery-rules">
        <h2 id="settings-delivery-rules">Who gets what</h2>
        <dl className="settings-group settings-delivery">
          {deliveryRules.map(rule => (
            <div key={rule.title}><dt><SettingsIcon name={rule.icon} />{rule.title}</dt><dd>{rule.value}</dd></div>
          ))}
        </dl>
        <p className="settings-note">Changes apply to the next safety session.</p>
      </section>
      <section className="settings-section" aria-labelledby="settings-sos-preview">
        <h2 id="settings-sos-preview">SOS preview</h2>
        <button className="settings-preview" type="button" onClick={() => edit("sosMessage")} aria-label="Edit SOS message" aria-haspopup="dialog">
          <SettingsIcon name="note" />
          <span><b>{contacts.length ? `To ${recipients}` : recipients}</b><span className="settings-preview-message">{sosMessage}</span></span>
          <SettingsIcon name="pencil" />
        </button>
      </section>

      <SettingsSheet title={title} onClose={() => setField(null)}>
        {field !== null && <form className="settings-form" onSubmit={save} key={field}>
          {timingField ? (
            <label>Duration ({timingField.unit})
              <input name="value" type="number" min={timingField.min} max={timingField.max} step={1} defaultValue={values[timingField.id]} required />
            </label>
          ) : (
            <div className="settings-field">
              <label htmlFor="alert-message">Message text</label>
              <textarea id="alert-message" name="value" maxLength={field === "sosMessage" ? 240 : 120}
                defaultValue={typeof field === "number" ? messages[field] : sosMessage} required />
            </div>
          )}
          {error && <p role="alert">{error}</p>}
          <button type="submit" className="settings-action settings-action-primary">Save changes</button>
        </form>}
      </SettingsSheet>
    </div>
  );
}
