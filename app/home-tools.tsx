"use client";

import { useRef } from "react";
import { HelpMessage } from "./help-message";

export function HomeTools() {
  const help = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button type="button" className="home-nearby" aria-haspopup="dialog"
        onClick={() => help.current?.showModal()}>
        Show a message for nearby help
      </button>
      <HelpMessage dialogRef={help} />
    </>
  );
}
