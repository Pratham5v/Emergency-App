"use client";

import { useRef } from "react";
import { HelpMessage } from "./help-message";

export function HomeTools() {
  const help = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button type="button" className="immediate-help-row" aria-haspopup="dialog"
        onClick={() => help.current?.showModal()}>
        <span className="immediate-help-icon">
          <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor"
            strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 6h18v12H3zm4 4h10m-10 4h7" />
          </svg>
        </span>
        <span><b>Show help message</b><small>If you can’t speak</small></span>
        <svg className="home-chevron" viewBox="0 0 24 24" aria-hidden="true" fill="none"
          stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="m9 6 6 6-6 6" />
        </svg>
      </button>
      <HelpMessage dialogRef={help} origin="home" />
    </>
  );
}
