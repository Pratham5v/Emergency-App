"use client";

import { useState, type FormEvent } from "react";
import { contactRole, primaryContacts, relationships, type TrustedContact } from "../../quick-contact/contacts";
import { savePreferences, usePreferences } from "../preferences";
import { SettingsIcon, SettingsSheet } from "../settings-ui";

type Editor = { mode: "add" | "edit" | "remove"; contact?: TrustedContact };

export function ContactsEditor() {
  const { contacts } = usePreferences();
  const [expanded, setExpanded] = useState<string | null | undefined>(undefined);
  const [editor, setEditor] = useState<Editor | null>(null);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const primaries = primaryContacts(contacts);
  const primaryCount = primaries.length;
  const secondaryCount = contacts.length - primaryCount;
  const openContact = expanded === undefined ? (primaries[0] ?? contacts[0])?.id : expanded;

  function open(next: Editor) {
    setError("");
    setEditor(next);
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name")).trim();
    const phone = String(form.get("phone")).trim();
    if (!name || !/^\+?[\d ()-]{7,22}$/.test(phone) || phone.replace(/\D/g, "").length < 7) {
      setError("Enter a name and a valid phone number.");
      return;
    }
    const original = editor?.contact;
    const relationship = relationships.find(value => value === form.get("relationship")) ?? "Other";
    const priority = form.get("priority") === "primary" ? "primary" : "secondary";
    const entry: TrustedContact = { id: original?.id ?? crypto.randomUUID(), name, phone, relationship, priority };
    savePreferences({ contacts: original ? contacts.map(item => item.id === entry.id ? entry : item) : [...contacts, entry] });
    setExpanded(entry.id);
    setStatus(`${name} saved.`);
    setEditor(null);
  }

  function move(index: number, direction: -1 | 1) {
    const updated = [...contacts];
    [updated[index], updated[index + direction]] = [updated[index + direction], updated[index]];
    savePreferences({ contacts: updated });
    setStatus(`${contacts[index].name} moved.`);
  }

  function remove() {
    const removed = editor?.contact;
    if (!removed) return;
    savePreferences({ contacts: contacts.filter(item => item.id !== removed.id) });
    if (openContact === removed.id) setExpanded(undefined);
    setStatus(`${removed.name} removed.`);
    setEditor(null);
  }

  return (
    <div className="settings-content contact-settings">
      <section className="settings-summary" aria-label="Contact setup">
        <span className="settings-tile-icon"><SettingsIcon name="people" /></span>
        <div><h2>{contacts.length} trusted {contacts.length === 1 ? "contact" : "contacts"}</h2>
          <p>{contacts.length ? `${primaryCount} primary · ${secondaryCount} secondary` : "Add someone you can reach when you need help."}</p>
        </div>
      </section>
      <button className="settings-action settings-action-primary contact-add" type="button" onClick={() => open({ mode: "add" })}>
        <SettingsIcon name="plus" />Add trusted contact
      </button>
      <div className="settings-live" role="status">{status}</div>
      <ul className="contact-setting-list" aria-label="Trusted contacts">
        {contacts.map((contact, index) => {
          const isOpen = openContact === contact.id;
          return (
            <li className={isOpen ? "contact-setting-card contact-setting-open" : "contact-setting-card"} key={contact.id}>
              <button type="button" className="contact-setting-heading" aria-expanded={isOpen} aria-controls={`details-${contact.id}`}
                onClick={() => setExpanded(isOpen ? null : contact.id)}>
                <span className="settings-avatar" aria-hidden="true">{contact.name[0]?.toUpperCase()}</span>
                <span className="settings-row-copy"><b>{contact.name}</b><small>{contactRole(contact.priority)}{contact.relationship && " · " + contact.relationship}{contact.phone ? " · Phone saved" : ""}</small></span>
                <SettingsIcon name={isOpen ? "up" : "down"} />
              </button>
              <div id={`details-${contact.id}`} className="contact-setting-body" hidden={!isOpen}>
                <h3>When they’re contacted</h3>
                <ul className="contact-rule-list">
                  <li><SettingsIcon name="bolt" />Red SOS</li>
                  {contact.priority === "primary" && <li><SettingsIcon name="shield" />When Yellow Signal starts</li>}
                  <li><SettingsIcon name="clock" />Missed Yellow check-in</li>
                </ul>
                {contact.phone && <p className="contact-phone">{contact.phone}</p>}
                <div className="contact-setting-toolbar">
                  <button className="settings-action" type="button" onClick={() => open({ mode: "edit", contact })}>Edit {contact.name}</button>
                  {contacts.length > 1 && <div className="contact-order">
                    <button className="settings-icon-button" type="button" disabled={index === 0} onClick={() => move(index, -1)} aria-label={`Move ${contact.name} up`}><SettingsIcon name="up" /></button>
                    <button className="settings-icon-button" type="button" disabled={index === contacts.length - 1} onClick={() => move(index, 1)} aria-label={`Move ${contact.name} down`}><SettingsIcon name="down" /></button>
                  </div>}
                  <button className="settings-text-action" type="button" onClick={() => open({ mode: "remove", contact })} aria-label={`Remove ${contact.name}`}>Remove</button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      {contacts.length > 0 && <p className="settings-explainer"><SettingsIcon name="info" />Changes to contact priority apply when you start a new safety session.</p>}

      <SettingsSheet title={editor ? editor.mode === "add" ? "Add trusted contact" :
        editor.mode === "edit" ? `Edit ${editor.contact?.name}` : `Remove ${editor.contact?.name}?` : null}
        onClose={() => setEditor(null)}>
        {editor?.mode === "remove" ? (
          <div className="settings-sheet-stack">
            <p>{editor.contact?.name} will be removed from future safety sessions and Quick Contact.</p>
            <button className="settings-action settings-action-danger" type="button" onClick={remove}>Remove contact</button>
          </div>
        ) : editor && (
          <form className="settings-form" onSubmit={save} key={editor.contact?.id ?? "add"}>
            <label>Name <input name="name" maxLength={45} defaultValue={editor.contact?.name} required /></label>
            <label>Phone number <input name="phone" type="tel" autoComplete="tel" maxLength={22} defaultValue={editor.contact?.phone} required /></label>
            <label><span id="contact-relationship-label">Relationship</span>
              <select name="relationship" aria-labelledby="contact-relationship-label" defaultValue={editor.contact?.relationship ?? "Other"}>
                {relationships.map(relationship => <option key={relationship}>{relationship}</option>)}
              </select>
            </label>
            <label><span id="contact-priority-label">Contact priority</span>
              <select name="priority" aria-labelledby="contact-priority-label" defaultValue={editor.contact?.priority ?? (primaryCount > 0 ? "secondary" : "primary")}>
                <option value="primary">Primary</option>
                <option value="secondary">Secondary</option>
              </select>
            </label>
            {error && <p role="alert">{error}</p>}
            <button type="submit" className="settings-action settings-action-primary">Save contact</button>
          </form>
        )}
      </SettingsSheet>
    </div>
  );
}
