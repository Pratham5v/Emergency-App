"use client";

import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";

const icons = {
  people: "M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2m19 0v-2a4 4 0 0 0-3-3.9M5.5 7a4 4 0 1 0 8 0 4 4 0 0 0-8 0M17 3.2a4 4 0 0 1 0 7.6",
  bell: "M18 8a6 6 0 1 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12a2.2 2.2 0 0 0 4 0",
  location: "M19 10c0 4.5-7 10-7 10s-7-5.5-7-10a7 7 0 1 1 14 0zM10 10a2 2 0 1 0 4 0 2 2 0 0 0-4 0",
  voice: "M9 6a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zm-4 6a7 7 0 0 0 14 0m-7 7v3m-3 0h6",
  practice: "M3 7a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3zm7 1.5 5 3.5-5 3.5z",
  bolt: "m13 2-8 12h6l-1 8 9-12h-7z",
  language: "M3 6h12m-6-3v3m4 0c-1 6-5 9-10 12m2-9c2 4 5 5 8 7m1 5 4-10 4 10m-7-3h6",
  chevron: "m9 6 6 6-6 6",
  back: "M20 12H5m6 6-6-6 6-6",
  up: "m6 14 6-6 6 6",
  down: "m6 10 6 6 6-6",
  plus: "M12 5v14M5 12h14",
  close: "m6 6 12 12M18 6 6 18",
  clock: "M21 12a9 9 0 1 0-18 0 9 9 0 0 0 18 0zm-9-4v4l3 2",
  check: "m5 12 4 4L19 6",
  note: "M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-4 3v-3a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm3 5h8m-8 4h6",
  pencil: "m14 6 4 4M4 20l5-1L20 8a2.8 2.8 0 0 0-4-4L5 15z",
  shield: "M12 22c5-2 8-5 8-9V5l-8-3-8 3v8c0 4 3 7 8 9zM9 12l2 2 4-4",
  info: "M21 12a9 9 0 1 0-18 0 9 9 0 0 0 18 0zm-9 0v5m0-10h.01",
} as const;

export type SettingsIconName = keyof typeof icons;

export function SettingsIcon({ name }: { name: SettingsIconName }) {
  return (
    <svg className="settings-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d={icons[name]} />
    </svg>
  );
}

export function SettingsHeader({ title, back = false, backHref = "/settings", backLabel = "Back to Settings" }: {
  title: string; back?: boolean; backHref?: string; backLabel?: string;
}) {
  return (
    <header className={back ? "settings-header settings-subheader" : "settings-header"}>
      {back && <Link className="settings-back" href={backHref} aria-label={backLabel}><SettingsIcon name="back" /></Link>}
      <h1>{title}</h1>
    </header>
  );
}

export function SettingsSheet({ title, onClose, children }: {
  title: string | null; onClose: () => void; children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const current = dialog.current;
    if (title && current && !current.open) current.showModal();
    if (!title && current?.open) current.close();
  }, [title]);

  return (
    <dialog className="settings-sheet" ref={dialog} onClose={onClose} aria-labelledby="settings-sheet-title">
      <div className="settings-sheet-header">
        <h2 id="settings-sheet-title">{title}</h2>
        <form method="dialog"><button type="submit" className="settings-sheet-close" aria-label="Close"><SettingsIcon name="close" /></button></form>
      </div>
      {children}
    </dialog>
  );
}
