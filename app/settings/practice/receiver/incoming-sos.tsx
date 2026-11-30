"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { SettingsHeader, SettingsIcon } from "../../settings-ui";
import { practiceReceiver, practiceTime, senderLocation, senderName, usePracticeIncident } from "./practice-incident";

const channels = ["SMS", "WhatsApp", "App notification"] as const;

export function IncomingSos() {
  const fromDrill = useSearchParams().get("from") === "drill";
  const { alert, ready, recipient, startedAt } = usePracticeIncident(fromDrill);
  const [channel, setChannel] = useState<typeof channels[number]>("SMS");
  const back = fromDrill ? "/active-alert?practice=1" : "/settings/practice";
  const expired = fromDrill && ready && !alert;

  return (
    <main className="screen tools-screen settings-screen receiver-screen">
      <SettingsHeader title="Incoming SOS" back backHref={back} backLabel={fromDrill ? "Back to practice SOS" : "Back to Practice Mode"} />
      <p className="receiver-kicker">Practice · {recipient}’s view</p>
      {expired ? <p>This practice alert has ended.</p> : (!fromDrill || alert) && <>
        <div className="receiver-channels" role="group" aria-label="Delivery channel">
          {channels.map(option => (
            <button type="button" key={option} aria-pressed={option === channel} onClick={() => setChannel(option)}>{option}</button>
          ))}
        </div>
        <article className="receiver-message" aria-label={channel + " example"}>
          <p className="receiver-message-alert">Emergency alert</p>
          <h2>{senderName} has activated an SOS alert</h2>
          <dl className="receiver-message-details">
            <div><dt>Location</dt><dd>{senderLocation} <span>· Last known</span></dd></div>
            <div><dt>Time</dt><dd>{practiceTime(startedAt)}</dd></div>
          </dl>
          <Link href={practiceReceiver + "/incident" + (fromDrill ? "?from=drill" : "")}>
            Open SOS alert <SettingsIcon name="chevron" />
          </Link>
          <p className="receiver-message-instructions">Please contact her immediately and call 112 for emergency assistance.</p>
        </article>
      </>}
    </main>
  );
}
