"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { quickMessages } from "../safety-options";
import { contacts, contactNames, type ContactId } from "./contacts";

const allContacts = contacts.map(contact => contact.id);
const shareDuration = 15;
const shareKey = "emergency-demo-location";

type LocationShare = { recipients: ContactId[]; endsAt: number };

function readShare(): LocationShare | null {
  try {
    const stored: LocationShare | null = JSON.parse(sessionStorage.getItem(shareKey) ?? "null");
    if (stored && stored.endsAt > Date.now() && Array.isArray(stored.recipients) &&
      stored.recipients.length > 0 && stored.recipients.every(id => allContacts.includes(id))) {
      return stored;
    }
  } catch {
    // The demo also works when browser storage is unavailable.
  }
  return null;
}

function writeShare(share: LocationShare | null) {
  try {
    if (share) sessionStorage.setItem(shareKey, JSON.stringify(share));
    else sessionStorage.removeItem(shareKey);
  } catch {
    // Keep the current screen usable when browser storage is unavailable.
  }
}

export function QuickContact() {
  const [selected, setSelected] = useState<ContactId[]>(["aditi"]);
  const [share, setShare] = useState<LocationShare | null>(null);
  const [status, setStatus] = useState("");
  const recipients = contactNames(selected);

  useEffect(() => { setShare(readShare()); }, []);

  useEffect(() => {
    if (!share) return;
    const timer = window.setTimeout(() => {
      writeShare(null);
      setShare(null);
      setStatus("Location sharing expired.");
    }, Math.max(0, share.endsAt - Date.now()));
    return () => window.clearTimeout(timer);
  }, [share]);

  function toggleContact(id: ContactId) {
    setSelected(current => current.includes(id) ? current.filter(item => item !== id) : [...current, id]);
    setStatus("");
  }

  function toggleShare() {
    const next = share ? null : { recipients: selected, endsAt: Date.now() + shareDuration * 60_000 };
    writeShare(next);
    setShare(next);
    setStatus(next ? "" : "Location sharing stopped.");
  }

  return (
    <div className="contact-content">
      <div className="contact-picker" role="group" aria-labelledby="contact-picker-title">
        <div className="contact-picker-heading">
          <h2 id="contact-picker-title">Who to reach</h2>
          <label className="select-all">
            <span>Select all</span>
            <input type="checkbox" checked={selected.length === allContacts.length}
              onChange={event => { setSelected(event.target.checked ? allContacts : []); setStatus(""); }} />
          </label>
        </div>
        {contacts.map(contact => (
          <label className="contact-row" key={contact.id}>
            <span className="contact-avatar" aria-hidden="true">{contact.name[0]}</span>
            <span><b>{contact.name}</b><small>{contact.role}</small></span>
            <input type="checkbox" checked={selected.includes(contact.id)}
              onChange={() => toggleContact(contact.id)} />
          </label>
        ))}
      </div>

      <p className="recipient-line">{recipients ? `To ${recipients}` : "Select at least one contact"}</p>
      <div className="contact-actions">
        <button type="button" className="tool-button primary-tool" disabled={selected.length !== 1}
          onClick={() => setStatus(`Calling ${recipients}…`)}>
          {selected.length === 1 ? `Call ${recipients}` : "Call (select one)"}
        </button>
        <button type="button" className="tool-button" disabled={!share && !selected.length} onClick={toggleShare}>
          {share ? "Stop sharing" : <>Share live location<small>{shareDuration} min</small></>}
        </button>
      </div>
      {share && <p className="sharing-status" role="status">Sharing your location with {contactNames(share.recipients)} until {new Date(share.endsAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}.</p>}

      <section className="quick-messages" aria-labelledby="quick-messages-title">
        <h2 id="quick-messages-title">Quick messages</h2>
        {quickMessages.map(message => (
          <button type="button" className="message-row" key={message} disabled={!selected.length}
            onClick={() => setStatus(`Message sent to ${recipients}: “${message}”`)}>
            {message}<span aria-hidden="true">↗</span>
          </button>
        ))}
      </section>

      <Link className="tool-button walk-entry" href="/quick-contact/walkie-talkie">Walkie-talkie <span aria-hidden="true">›</span></Link>
      <p className="tool-status" role="status">{status}</p>
    </div>
  );
}
