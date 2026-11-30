"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { primaryContacts, type ContactId } from "../contacts";
import { defaults, usePreferences } from "../../settings/preferences";
import { TabBar } from "../../tab-bar";
import { useYellowSignal } from "../../yellow-signal/session";

type Target = ContactId | "everyone";
type Reply = { id: ContactId; name: string; text: string };
type Recording = { target: Target; pointerId: number | null; startedAt: number; bounds?: DOMRect };

export function WalkieTalkie() {
  const { contacts: savedContacts } = usePreferences();
  const params = useSearchParams();
  const practice = params.get("practice") === "1";
  const { session } = useYellowSignal(practice);
  const fromYellow = params.get("from") === "yellow";
  const contacts = (fromYellow ? session?.contacts : undefined) ?? (practice && !savedContacts.length ? defaults.contacts : savedContacts);
  const [selection, setTarget] = useState<Target | null>(null);
  const defaultContact = contacts.find(contact => contact.id === params.get("contact")) ?? primaryContacts(contacts)[0] ?? contacts[0];
  const target = selection === "everyone" || contacts.some(contact => contact.id === selection) ?
    selection ?? "" : defaultContact?.id ?? "";
  function targetName(recipient: Target) {
    return recipient === "everyone" ? "everyone" : contacts.find(contact => contact.id === recipient)?.name ?? "the selected contact";
  }
  const [recording, setRecording] = useState(false);
  const [incoming, setIncoming] = useState<Reply[]>([]);
  const [status, setStatus] = useState("");
  const [transcript, setTranscript] = useState<Reply | null>(null);
  const [callRequests, setCallRequests] = useState<ContactId[]>([]);
  const active = useRef<Recording | null>(null);
  const replyTimers = useRef<number[]>([]);
  const repliesScheduled = useRef(false);

  useEffect(() => () => {
    replyTimers.current.forEach(timer => window.clearTimeout(timer));
    window.speechSynthesis?.cancel();
  }, []);

  function startRecording(pointerId: number | null, bounds?: DOMRect) {
    if (active.current || !contacts.length) return;
    window.speechSynthesis?.cancel();
    active.current = { target, pointerId, startedAt: performance.now(), bounds };
    setRecording(true);
    setStatus("");
    setTranscript(null);

    if (!repliesScheduled.current) {
      repliesScheduled.current = true;
      const replies = [...contacts.slice(0, 2)].reverse().map((contact, index) => ({
        id: contact.id, name: contact.name, text: index === 0 ? "I am here. Can I call you?" : "I saw this. Where are you right now?",
      }));
      replyTimers.current = replies.map((reply, index) => window.setTimeout(() => {
        setIncoming(current => [...current, reply]);
      }, 650 + index * 1000));
    }
  }

  function finishRecording(send: boolean) {
    const current = active.current;
    if (!current) return;
    active.current = null;
    setRecording(false);

    if (!send) {
      setStatus("Recording discarded.");
      return;
    }
    if (performance.now() - current.startedAt < 250) {
      setStatus("Hold to talk, then release to send.");
      return;
    }
    const seconds = Math.max(1, Math.round((performance.now() - current.startedAt) / 1000));
    setStatus(practice ? `Practice voice message for ${targetName(current.target)} · ${seconds}s` :
      `Voice message sent to ${targetName(current.target)} · ${seconds}s`);
  }

  function startHold(event: PointerEvent<HTMLButtonElement>) {
    if (!event.isPrimary || event.button !== 0 || active.current) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    startRecording(event.pointerId, event.currentTarget.getBoundingClientRect());
  }

  function endHold(event: PointerEvent<HTMLButtonElement>) {
    const current = active.current;
    if (current?.pointerId !== event.pointerId || !current.bounds) return;
    const { bounds } = current;
    const inside = event.clientX >= bounds.left && event.clientX <= bounds.right &&
      event.clientY >= bounds.top && event.clientY <= bounds.bottom;
    finishRecording(inside);
  }

  function cancelHold(event: PointerEvent<HTMLButtonElement>) {
    if (active.current?.pointerId === event.pointerId) finishRecording(false);
  }

  function playReply(reply: Reply) {
    if (active.current) return;
    setTranscript(reply);
    if ("speechSynthesis" in window && "SpeechSynthesisUtterance" in window) {
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(new SpeechSynthesisUtterance(reply.text));
    }
  }

  return (
    <>
      <div className="walk-content">
        <fieldset className="contact-picker" disabled={recording || !contacts.length}>
          <legend>Recipient</legend>
          <div className="voice-targets">
            {[...contacts.map(contact => ({ id: contact.id, name: contact.name })), { id: "everyone", name: "Everyone" }].map(option => (
              <label key={option.id}>
                <input type="radio" name="voice-target" checked={target === option.id} value={option.id}
                  onChange={event => { setTarget(event.target.value as Target); setStatus(""); }} />
                {option.name}
              </label>
            ))}
          </div>
        </fieldset>

        <section className="voice-replies" aria-labelledby="replies-title">
          <h2 id="replies-title">Replies</h2>
          <p className="tool-status" role="status">
            {incoming.length === 0 ? "Voice replies will appear here." :
              recording ? `${incoming.length} voice ${incoming.length === 1 ? "reply" : "replies"} waiting. Keep recording.` : ""}
          </p>
          {incoming.map(reply => (
            <article key={reply.id} className="voice-reply">
              <b>Voice message from {reply.name}</b>
              {transcript?.id === reply.id && <p>{reply.text}</p>}
              <div className="contact-actions">
                <button className="tool-button" type="button" disabled={recording} onClick={() => playReply(reply)}>
                  Play <span className="visually-hidden">{reply.name}’s message</span>
                </button>
                <button className="tool-button" type="button" disabled={callRequests.includes(reply.id)}
                  onClick={() => {
                    setCallRequests(current => [...current, reply.id]);
                    setStatus(practice ? `Practice call request for ${reply.name}.` : `Asked ${reply.name} to call.`);
                  }}>
                  {callRequests.includes(reply.id) ? "Call requested" : `Ask ${reply.name} to call`}
                </button>
              </div>
            </article>
          ))}
        </section>

        <div className="voice-control">
          <p className="tool-status" role="status">{status}</p>
          <button className="hold-to-talk" type="button" disabled={!contacts.length}
            onPointerDown={startHold} onPointerUp={endHold}
            onPointerCancel={cancelHold} onLostPointerCapture={cancelHold}
            onContextMenu={event => event.preventDefault()}
            onClick={event => {
              if (event.detail !== 0) return;
              if (active.current) finishRecording(true);
              else startRecording(null);
            }}
            onKeyDown={event => {
              if (event.key === "Escape" && active.current) finishRecording(false);
              if (event.repeat && (event.key === " " || event.key === "Enter")) event.preventDefault();
            }}>
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor"
              strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <rect x="9" y="3" width="6" height="12" rx="3" /><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 18v3m-3 0h6" />
            </svg>
            {recording ? `Recording for ${targetName(target)}` : `Hold to talk to ${targetName(target)}`}
          </button>
          <p className="voice-hint">{!contacts.length ? "Add a trusted contact in Settings." : recording ? "Release to send. Slide off the button before releasing to cancel." : "Press Enter to start or stop without holding."}</p>
          {recording && active.current?.pointerId === null && <button className="tool-button voice-cancel" type="button" onClick={() => finishRecording(false)}>Discard recording</button>}
        </div>
      </div>
      {practice ? <>
        <p>Use Push to Talk to get someone’s attention. Switch to a call for a conversation.</p>
        <Link className="tool-back" href="/settings/practice">Finish practice</Link>
      </> : <TabBar current="/quick-contact" />}
    </>
  );
}
