"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { defaults, usePreferences } from "../settings/preferences";
import { contactRole, contactNames, primaryContacts, type ContactId } from "./contacts";

const shareDuration = 15;

type LocationShare = { recipients: ContactId[]; endsAt: number };

let shareForPage: LocationShare | null = null;

function readShare() {
  if (shareForPage && shareForPage.endsAt <= Date.now()) shareForPage = null;
  return shareForPage;
}

export function QuickContactFromUrl({ practice = false }: { practice?: boolean }) {
  const params = useSearchParams();
  const contact = params.get("contact");
  const fromRed = practice && params.get("from") === "red";
  return (
    <>
      <QuickContact key={contact ?? ""} initialContact={contact} practice={practice} fromRed={fromRed} />
      {fromRed && <Link className="tool-back" href="/active-alert?practice=1">Back to practice SOS</Link>}
    </>
  );
}

function QuickContact({ initialContact, practice, fromRed }: { initialContact: ContactId | null; practice: boolean; fromRed: boolean }) {
  const { contacts: savedContacts, messages } = usePreferences();
  const contacts = practice && !savedContacts.length ? defaults.contacts : savedContacts;
  const allContacts = contacts.map(contact => contact.id);
  const [selection, setSelected] = useState<ContactId[] | null>(null);
  const defaultContact = contacts.find(contact => contact.id === initialContact) ?? primaryContacts(contacts)[0] ?? contacts[0];
  const selected = (selection ?? (defaultContact ? [defaultContact.id] : [])).filter(id => allContacts.includes(id));
  const [share, setShare] = useState<LocationShare | null>(null);
  const [status, setStatus] = useState("");
  const recipients = contactNames(selected, contacts);

  useEffect(() => { if (!practice) setShare(readShare()); }, [practice]);

  useEffect(() => {
    if (!share) return;
    const timer = window.setTimeout(() => {
      if (!practice) shareForPage = null;
      setShare(null);
      setStatus("Location sharing expired.");
    }, Math.max(0, share.endsAt - Date.now()));
    return () => window.clearTimeout(timer);
  }, [share, practice]);

  function toggleContact(id: ContactId) {
    setSelected(selected.includes(id) ? selected.filter(item => item !== id) : [...selected, id]);
    setStatus("");
  }

  function toggleShare() {
    const next = share ? null : { recipients: selected, endsAt: Date.now() + shareDuration * 60_000 };
    if (!practice) shareForPage = next;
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
            <input type="checkbox" checked={allContacts.length > 0 && selected.length === allContacts.length} disabled={!allContacts.length}
              onChange={event => { setSelected(event.target.checked ? allContacts : []); setStatus(""); }} />
          </label>
        </div>
        {contacts.map(contact => (
          <label className="contact-row" key={contact.id}>
            <span className="contact-avatar" aria-hidden="true">{contact.name[0]}</span>
            <span><b>{contact.name}</b><small>{contactRole(contact.priority)}</small></span>
            <input type="checkbox" checked={selected.includes(contact.id)}
              onChange={() => toggleContact(contact.id)} />
          </label>
        ))}
      </div>

      <p className="recipient-line">{recipients ? `To ${recipients}` : "Select at least one contact"}</p>
      <div className="contact-actions">
        <button type="button" className="tool-button primary-tool" disabled={selected.length !== 1}
          onClick={() => setStatus(practice ? `Practice call to ${recipients}. No call was placed.` : `Calling ${recipients}…`)}>
          {selected.length === 1 ? `Call ${recipients}` : "Call (select one)"}
        </button>
        <button type="button" className="tool-button" disabled={!share && !selected.length} onClick={toggleShare}>
          {share ? "Stop sharing" : <>Share live location<small>{shareDuration} min</small></>}
        </button>
      </div>
      {share && <p className="sharing-status" role="status">{practice ? "Practice sharing with " : "Sharing your location with "}{contactNames(share.recipients, contacts) || "your selected contacts"} until {new Date(share.endsAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}.</p>}

      <section className="quick-messages" aria-labelledby="quick-messages-title">
        <h2 id="quick-messages-title">Quick messages</h2>
        {messages.map((message, index) => (
          <button type="button" className="message-row" key={index} disabled={!selected.length}
            onClick={() => setStatus(practice ? `Practice message for ${recipients}: “${message}”` : `Message sent to ${recipients}: “${message}”`)}>
            {message}<span aria-hidden="true">↗</span>
          </button>
        ))}
      </section>

      <Link className="tool-button walk-entry" href={practice ? {
        pathname: "/quick-contact/walkie-talkie",
        query: { practice: "1", from: fromRed ? "red" : "quick", ...(selected.length === 1 ? { contact: selected[0] } : {}) },
      } : "/quick-contact/walkie-talkie"}>
        {practice ? "Practice Push to Talk" : "Walkie-talkie"} <span aria-hidden="true">›</span>
      </Link>
      <p className="tool-status" role="status">{status}</p>
    </div>
  );
}
