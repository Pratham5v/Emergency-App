"use client";

import { useRouter } from "next/navigation";
import { useAlertRecipients } from "./alert-recipient";
import { forgetAlertRecipients } from "./alert-delivery";
import { HelpMessage } from "../help-message";
import { useRef, useState, type PointerEvent, type ReactNode } from "react";

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  );
}

function PhoneIcon() {
  return (
    <Icon>
      <path d="M21 16.5v3a2 2 0 0 1-2.2 2 18 18 0 0 1-8-2.9 18 18 0 0 1-5.4-5.4 18 18 0 0 1-2.9-8 2 2 0 0 1 2-2.2h3a2 2 0 0 1 2 1.7l.5 2.8a2 2 0 0 1-.6 2l-1.3 1.3a14 14 0 0 0 5.4 5.4l1.3-1.3a2 2 0 0 1 2-.6l2.8.5a2 2 0 0 1 1.4 1.7Z" />
    </Icon>
  );
}

export function AlertActions() {
  const router = useRouter();
  const [firstRecipient] = useAlertRecipients();
  const recipient = firstRecipient?.name;
  const closeAlert = () => {
    const practice = new URLSearchParams(location.search).get("practice") === "1";
    forgetAlertRecipients(practice);
    router.replace(practice ? "/settings/practice/sos-result?outcome=ended" : "/");
  };
  const nearbyDialog = useRef<HTMLDialogElement>(null);
  const endDialog = useRef<HTMLDialogElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef<{ pointerId: number; start: number; travel: number } | null>(null);
  const [offset, setOffset] = useState(0);

  function startSlide(event: PointerEvent<HTMLButtonElement>) {
    if (!event.isPrimary || event.button !== 0 || !track.current) return;
    const handle = event.currentTarget;
    const travel = track.current.clientWidth - handle.offsetWidth - 8;
    if (travel <= 0) return;
    handle.setPointerCapture(event.pointerId);
    drag.current = { pointerId: event.pointerId, start: event.clientX, travel };
  }

  function moveSlide(event: PointerEvent<HTMLButtonElement>) {
    const gesture = drag.current;
    if (gesture?.pointerId !== event.pointerId) return;
    setOffset(Math.max(0, Math.min(gesture.travel, event.clientX - gesture.start)));
  }

  function resetSlide() {
    drag.current = null;
    setOffset(0);
  }

  function endSlide(event: PointerEvent<HTMLButtonElement>) {
    const gesture = drag.current;
    if (gesture?.pointerId !== event.pointerId) return;
    resetSlide();
    if (event.clientX - gesture.start >= gesture.travel * 0.9) {
      closeAlert();
    }
  }

  return (
    <>
      <section className="incident-controls" aria-label="Help actions">
        <button type="button" className="incident-action primary" disabled>
          <PhoneIcon />
          <span>Call 112</span>
          <small>Emergency services</small>
        </button>
        <button type="button" className="incident-action display-message"
          onClick={() => nearbyDialog.current?.showModal()}>
          <Icon><path d="M20.5 15.5a2 2 0 0 1-2 2h-8l-5 3v-3h-1a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2zM7 9h9M7 12h6" /></Icon>
          <span>Show a message for nearby help</span>
        </button>
        <div className="incident-secondary">
          <button type="button" className="incident-action" disabled>
            <Icon><rect x="5" y="3" width="14" height="15" rx="3" /><path d="M5 10h14M8 18l-2 3m10-3 2 3M9 14h.01M15 14h.01" /></Icon>
            Call Metro security
          </button>
          <button type="button" className="incident-action" disabled>
            <PhoneIcon /> {recipient ? `Call ${recipient}` : "Call trusted contact"}
          </button>
        </div>
      </section>

      <footer className="incident-end">
        <div className="safe-track" ref={track}>
          <button type="button" className="safe-handle" aria-label="Confirm you’re safe"
            aria-describedby="safe-explanation" style={{ transform: `translateX(${offset}px)` }}
            onPointerDown={startSlide} onPointerMove={moveSlide} onPointerUp={endSlide}
            onPointerCancel={resetSlide} onLostPointerCapture={resetSlide}
            onClick={event => { if (event.detail === 0) endDialog.current?.showModal(); }}>
            <Icon><path d="m5 12 4 4L19 6" /></Icon>
          </button>
          <span aria-hidden="true">Slide if you’re safe</span>
          <Icon><path d="m5 7 5 5-5 5m7-10 5 5-5 5" /></Icon>
        </div>
        <p id="safe-explanation">Closes the alert and stops location sharing.</p>
      </footer>

      <HelpMessage dialogRef={nearbyDialog} origin="alert" />

      <dialog className="app-dialog" ref={endDialog} aria-labelledby="end-title">
        <h2 id="end-title">End the alert?</h2>
        <p>This closes the alert and stops location sharing.</p>
        <form method="dialog">
          <button type="submit" autoFocus>Keep alert active</button>
          <button type="button" onClick={() => {
            endDialog.current?.close();
            closeAlert();
          }}>End alert</button>
        </form>
      </dialog>
    </>
  );
}
