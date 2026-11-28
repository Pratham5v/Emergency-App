import type { RefObject } from "react";
import { usePreferences } from "./settings/preferences";
import "./help-message.css";

export function HelpMessage({ dialogRef, origin }: {
  dialogRef: RefObject<HTMLDialogElement | null>;
  origin: "home" | "alert";
}) {
  const fromAlert = origin === "alert";
  const { language } = usePreferences();
  const english = (
    <section lang="en" aria-labelledby="nearby-message-title">
      <h2 id="nearby-message-title">I need help</h2>
      <p>I can’t speak right now.</p>
      <p>Please stay with me and help me call <strong>112.</strong></p>
    </section>
  );
  const hindi = (
    <section lang="hi" aria-labelledby="nearby-message-hindi">
      <h2 id="nearby-message-hindi">मुझे मदद चाहिए</h2>
      <p>मैं अभी बोल नहीं पा रही हूँ।</p>
      <p>कृपया मेरे साथ रहें और <strong>112</strong> पर कॉल करने में मेरी मदद करें।</p>
    </section>
  );

  return (
    <dialog className="nearby-message" ref={dialogRef} aria-labelledby={language === "hi" ? "nearby-message-hindi" : "nearby-message-title"}>
      <div className="nearby-message-layout">
        <div className="nearby-message-panels">
          {language === "hi" ? <>{hindi}{english}</> : <>{english}{hindi}</>}
        </div>
        <form method="dialog">
          <button type="submit">
            <span aria-hidden="true">←</span>
            <span lang="en">{fromAlert ? "Back to alert" : "Back to Home"}</span>
            <span lang="hi">{fromAlert ? "अलर्ट पर लौटें" : "होम पर लौटें"}</span>
          </button>
        </form>
      </div>
    </dialog>
  );
}
