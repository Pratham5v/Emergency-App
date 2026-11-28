import type { RefObject } from "react";

export function HelpMessage({ dialogRef }: { dialogRef: RefObject<HTMLDialogElement | null> }) {
  return (
    <dialog className="app-dialog" ref={dialogRef} aria-labelledby="nearby-message">
      <h2 id="nearby-message">I need help.</h2>
      <p>I can’t speak right now. Please stay with me.</p>
      <form method="dialog"><button type="submit">Close message</button></form>
    </dialog>
  );
}
