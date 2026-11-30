"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { SettingsIcon } from "../../settings-ui";

const choices = [
  { label: "Red Signal", icon: "bolt", tone: "red" },
  { label: "Yellow Signal", icon: "clock", tone: "yellow" },
  { label: "Quick Contact", icon: "people", tone: "green" },
] as const;
type Choice = typeof choices[number]["label"];

const situations = [
  {
    text: "Someone is following you, and you’re feeling uncomfortable.",
    answer: "Yellow Signal",
    reason: "If you feel unsure and want someone to check in, Yellow Signal shares your location with primary contacts and prompts you to respond. If you feel in immediate danger, use Red Signal or Call 112.",
  },
  {
    text: "You’re in immediate danger and need emergency assistance.",
    answer: "Red Signal",
    reason: "Red Signal starts an SOS alert for your trusted contacts. Use the separate Call 112 action to reach emergency services.",
  },
  {
    text: "You just want to let a trusted person know where you are.",
    answer: "Quick Contact",
    reason: "Quick Contact lets you choose the person you want to reach and share your location with them directly.",
  },
] as const;

export function SignalGuide() {
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState<Choice | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const situation = situations[index];

  function moveTo(next: number) {
    setIndex(next);
    setChoice(null);
    requestAnimationFrame(() => heading.current?.focus());
  }

  return situation ? (
    <section className="signal-guide" aria-labelledby="signal-situation">
      <p className="signal-guide-progress">Situation {index + 1} of {situations.length}</p>
      <h2 id="signal-situation" ref={heading} tabIndex={-1}>{situation.text}</h2>
      <p className="signal-guide-question">What would you open?</p>
      <div className="signal-guide-options" role="group" aria-label="Choose a signal">
        {choices.map(option => (
          <button key={option.label} type="button" data-tone={option.tone} aria-pressed={choice === option.label}
            onClick={() => setChoice(option.label)}>
            <SettingsIcon name={option.icon} />{option.label}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        {choice && <aside className="signal-guide-feedback">
          <strong>{choice === situation.answer ? `${situation.answer} fits here` : `For this situation, use ${situation.answer}`}</strong>
          <p>{situation.reason}</p>
        </aside>}
      </div>
      {choice && <button className="settings-action settings-action-primary practice-start" type="button" onClick={() => moveTo(index + 1)}>
        {index + 1 < situations.length ? "Next situation" : "See recap"}
      </button>}
    </section>
  ) : (
    <section className="signal-guide" aria-labelledby="signal-recap">
      <h2 id="signal-recap" ref={heading} tabIndex={-1}>Keep these three choices in mind</h2>
      <dl className="signal-guide-recap">
        <div><dt>Red Signal</dt><dd>Immediate danger and emergency help.</dd></div>
        <div><dt>Yellow Signal</dt><dd>You feel unsafe or unsure and want check-ins.</dd></div>
        <div><dt>Quick Contact</dt><dd>Reach a trusted person directly.</dd></div>
      </dl>
      <Link href="/settings/practice" className="settings-action settings-action-primary practice-start">Back to Practice Mode</Link>
      <button className="settings-action" type="button" onClick={() => moveTo(0)}>Try again</button>
    </section>
  );
}
