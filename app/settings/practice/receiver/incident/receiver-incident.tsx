"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { updatePracticeResponse } from "../../../../active-alert/alert-delivery";
import { formatArrival, sampleTrip } from "../../../../trip/trip-details";
import { TripMap } from "../../../../trip/trip-map";
import { SettingsIcon } from "../../../settings-ui";
import {
  practiceReceiver, practiceTime, senderLocation, senderName, sharedPracticeIncident, usePracticeIncident,
} from "../practice-incident";
import styles from "./receiver-incident.module.css";

export function ReceiverIncident() {
  const params = useSearchParams();
  const shared = params.get("view") === "shared";
  const fromDrill = !shared && params.get("from") === "drill";
  const { alert, ready, recipient, nearby, startedAt } = usePracticeIncident(fromDrill);
  const drillStartedAt = alert?.startedAt;
  const [sampleResponseAt, setSampleResponseAt] = useState<number>();
  const [callStatus, setCallStatus] = useState("");
  const [age, setAge] = useState(1);
  const [showHistory, setShowHistory] = useState(false);
  const map = useRef<HTMLDialogElement>(null);
  const responseAt = fromDrill ? alert?.respondedAt : sampleResponseAt;
  const responding = responseAt !== undefined;

  useEffect(() => {
    if (drillStartedAt !== undefined) updatePracticeResponse(drillStartedAt, "opened");
  }, [drillStartedAt]);

  useEffect(() => {
    if (startedAt === null) return;
    const update = () => setAge(Math.max(1, Math.floor((Date.now() - startedAt + 60_000) / 60_000)));
    update();
    const clock = window.setInterval(update, 5_000);
    return () => window.clearInterval(clock);
  }, [startedAt]);

  function respond() {
    if (responding) return;
    if (fromDrill && alert) updatePracticeResponse(alert.startedAt, "responding");
    else setSampleResponseAt(performance.now());
  }

  const back = practiceReceiver + (fromDrill ? "?from=drill" : "");
  const locationAge = age >= 60 ? `${Math.floor(age / 60)} hr ago` : `${age} min ago`;
  const locationTime = startedAt === null ? "6:41 PM" : practiceTime(startedAt - 60_000);
  const activities = [
    ...(responding ? [{ time: practiceTime(performance.timeOrigin + responseAt), text: `${recipient} is responding` }] : []),
    ...(alert?.acknowledgedAt !== undefined ? [
      { time: practiceTime(performance.timeOrigin + alert.acknowledgedAt), text: `${recipient} opened the SOS alert` },
    ] : []),
    { time: practiceTime(startedAt), text: "SOS activated" },
    { time: locationTime, text: "Last location shared" },
    ...(!fromDrill ? [
      { time: "6:41 PM", text: "Safety check-in missed" },
      { time: "6:37 PM", text: "Yellow Signal activated" },
      { time: "6:33 PM", text: "Metro trip started" },
    ] : []),
  ];

  return (
    <main className={`screen ${styles.screen}`}>
      <header className={styles.top}>
        {!shared && <Link className={styles.back} href={back}><SettingsIcon name="back" /> Incoming SOS</Link>}
        <span className={styles.practice} aria-label={shared ? "Practice alert, limited view" : "Practice mode"}>
          {shared ? "Shared practice alert" : "Practice mode"}
        </span>
      </header>
      {fromDrill && !alert ? (
        <section className={styles.empty} aria-live="polite">
          <h1>{ready ? "Practice alert ended" : "Opening practice alert…"}</h1>
          {ready && <Link className={styles.textLink} href="/settings/practice">Back to Practice Mode <SettingsIcon name="chevron" /></Link>}
        </section>
      ) : (
        <>
          <section className={styles.hero} aria-labelledby="receiver-sender">
            <div className={styles.identity}>
              <p className={styles.alertLabel}><AlertIcon /> Active SOS</p>
              <h1 id="receiver-sender"><span className="visually-hidden">SOS from </span>{senderName}</h1>
              <p className={styles.timestamp}>Alert started at {practiceTime(startedAt)}</p>
            </div>
            <div className={styles.location}>
              <p className={styles.locationLabel}>{shared ? "Last known area" : "Last known location"}</p>
              <h2>{shared ? "North Campus, Delhi" : senderLocation}</h2>
              {shared ? <p className={styles.locationNote}>Limited view</p> : <>
                <p className={styles.locationNote}>Shared {locationAge} · {locationTime}</p>
                <div className={styles.journey}>
                  <span>Metro to {sampleTrip.destination.replace(/ Metro$/, "")}</span>
                  <span className={styles.journeyEta}>ETA <time dateTime={sampleTrip.arrival}>{formatArrival(sampleTrip.arrival)}</time></span>
                </div>
              </>}
            </div>
          </section>

          {!shared && <>
            <div className={styles.body}>
              <section className={styles.respond} aria-labelledby="receiver-respond">
                <div className={styles.responseHeading}>
                  <h2 id="receiver-respond">Respond to SOS</h2>
                  <p>No calls are placed in practice.</p>
                </div>
                <div className={styles.calls}>
                  <button className={styles.callSender} type="button"
                    onClick={() => setCallStatus("Practice call to Meera selected. No call was placed.")}>
                    <PhoneIcon /><span><strong>Call Meera</strong><small>+91 ••••• 4821</small></span>
                  </button>
                  <button className={styles.callEmergency} type="button"
                    onClick={() => setCallStatus("Practice call to 112 selected. No call was placed.")}>
                    <PhoneIcon /><span><strong>Call 112</strong><small>Emergency services</small></span>
                  </button>
                </div>
                <p className={styles.feedback} role="status">{callStatus}</p>
                <button className={styles.responseButton} data-responding={responding} aria-disabled={responding}
                  type="button" onClick={respond}>
                  <span className={styles.responseIcon}><SettingsIcon name="check" /></span>
                  <span><strong>{responding ? "Response recorded" : "I’m responding"}</strong>
                    <small>{responding ? `${recipient} is responding in this drill.` : "Record that you’re handling this alert."}</small></span>
                  {!responding && <SettingsIcon name="chevron" />}
                </button>
                <span className="visually-hidden" role="status">{responding ? "Response recorded." : ""}</span>
                {fromDrill && responding && <Link className={styles.textLink} href="/active-alert?practice=1">
                  Return to practice SOS <SettingsIcon name="chevron" />
                </Link>}
              </section>

              <section className={styles.coordinate} aria-labelledby="receiver-coordinate">
                <div className={styles.coordinateHeading}>
                  <h2 id="receiver-coordinate">Coordinate help</h2>
                  <button className={styles.mapButton} type="button" aria-haspopup="dialog"
                    onClick={() => map.current?.showModal()}><SettingsIcon name="location" />View map</button>
                </div>
                <NearbyContact nearby={nearby} />
                <div className={styles.tools}>
                  <Disclosure title="Nearby help" icon="shield">
                    <a className={styles.textLink} href="https://www.delhipolice.gov.in/telephone-directory.html" target="_blank" rel="noreferrer">
                      Delhi Police station directory <SettingsIcon name="chevron" />
                      <span className="visually-hidden"> (opens in a new tab)</span>
                    </a>
                  </Disclosure>
                  <SharePracticeIncident />
                </div>
              </section>

              <section className={styles.activity} aria-labelledby="receiver-activity">
                <h2 id="receiver-activity">Activity</h2>
                <ActivityList events={showHistory ? activities : activities.slice(0, 1)} />
                <button type="button" className={styles.historyToggle} aria-expanded={showHistory} aria-controls="receiver-events"
                  onClick={() => setShowHistory(!showHistory)}>
                  <SettingsIcon name="clock" />{showHistory ? "Hide earlier activity" : "Earlier activity"}<SettingsIcon name="down" />
                </button>
              </section>
            </div>
            <dialog ref={map} className={styles.dialog} aria-labelledby="receiver-location-dialog">
              <div className={styles.dialogHeader}>
                <h2 id="receiver-location-dialog">Last known location</h2>
                <form method="dialog"><button className={styles.iconButton} type="submit" autoFocus aria-label="Close map"><SettingsIcon name="close" /></button></form>
              </div>
              <p className={styles.dialogLocation}><strong>{senderLocation}</strong><span>Shared at {locationTime} · {locationAge}</span></p>
              <div className={styles.map}>
                <TripMap>
                  <span className={`${styles.mapMarker} ${styles.mapSender}`}>Meera</span>
                  {nearby && <span className={`${styles.mapMarker} ${styles.mapNearby}`}>{nearby}</span>}
                  <span className={`${styles.mapMarker} ${styles.mapYou}`}>You</span>
                </TripMap>
              </div>
              <p className={styles.mapNote}>Example positions for this practice alert.</p>
            </dialog>
          </>}
        </>
      )}
    </main>
  );
}

function NearbyContact({ nearby }: { nearby?: string }) {
  const [status, setStatus] = useState("");
  if (!nearby) return <p className={styles.noContact}>No other trusted contact has shared a location in this drill.</p>;

  return (
    <>
      <div className={styles.contact}>
        <span className={styles.avatar} aria-hidden="true">{Array.from(nearby)[0]}</span>
        <div className={styles.contactCopy}>
          <strong>{nearby}</strong>
          <p>About 2 km from Meera’s last known location</p>
        </div>
        <button type="button" className={styles.contactButton}
          onClick={() => setStatus(`Practice contact with ${nearby} selected.`)}>
          <PhoneIcon /> Contact {nearby}
        </button>
      </div>
      <p className={styles.distance}>You’re about 10 km away.</p>
      <p className={styles.feedback} role="status">{status}</p>
    </>
  );
}

function ActivityList({ events }: { events: { time: string; text: string }[] }) {
  return (
    <ol id="receiver-events" className={styles.events} role="list">
      {events.map(event => <li key={event.text}><span className={styles.eventTime}>{event.time}</span><span>{event.text}</span></li>)}
    </ol>
  );
}

function Disclosure({ title, icon, children }: { title: string; icon: "clock" | "shield" | "note"; children: ReactNode }) {
  return (
    <details className={styles.disclosure}>
      <summary><SettingsIcon name={icon} /><span>{title}</span><SettingsIcon name="down" /></summary>
      <div className={styles.disclosureContent}>{children}</div>
    </details>
  );
}

function SharePracticeIncident() {
  const [url, setUrl] = useState("");
  const [feedback, setFeedback] = useState("");
  const qr = useRef<HTMLDialogElement>(null);
  const qrImage = useRef<HTMLCanvasElement>(null);
  const input = useRef<HTMLInputElement>(null);

  function getLink() {
    const link = new URL(sharedPracticeIncident, window.location.origin).href;
    setUrl(link);
    return link;
  }

  async function copyLink() {
    const link = getLink();
    try {
      await navigator.clipboard.writeText(link);
      setFeedback("Practice link copied.");
    } catch {
      setFeedback("Select the link below to copy it.");
      requestAnimationFrame(() => { input.current?.focus(); input.current?.select(); });
    }
  }

  function downloadQr() {
    if (!qrImage.current) return;
    const download = document.createElement("a");
    download.href = qrImage.current.toDataURL("image/png");
    download.download = "practice-sos-qr.png";
    download.click();
  }

  return (
    <Disclosure title="Share incident" icon="note">
      <p className={styles.shareDescription}>The link shows the sample alert status and general area.</p>
      <div className={styles.shareActions}>
        <button type="button" onClick={copyLink}>Copy link</button>
        <button type="button" aria-haspopup="dialog" onClick={() => { getLink(); qr.current?.showModal(); }}>Show QR</button>
      </div>
      <p role="status" className={styles.feedback}>{feedback}</p>
      {url && <input className={styles.shareUrl} ref={input} aria-label="Practice sharing link" readOnly
        value={url} onFocus={event => event.target.select()} />}
      <dialog className={styles.dialog} ref={qr} aria-labelledby="receiver-qr-title">
        <div className={styles.dialogHeader}>
          <h2 id="receiver-qr-title">Practice alert QR</h2>
          <form method="dialog"><button className={styles.iconButton} type="submit" autoFocus aria-label="Close QR"><SettingsIcon name="close" /></button></form>
        </div>
        {url && <QRCodeCanvas className={styles.qr} ref={qrImage} value={url} size={224} marginSize={4}
          role="img" aria-label="QR code for the limited practice alert" />}
        <p className={styles.mapNote}>Scan to open the limited practice alert.</p>
        <button className={styles.download} type="button" onClick={downloadQr}>Download QR</button>
      </dialog>
    </Disclosure>
  );
}

function PhoneIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 3H5a2 2 0 0 0-2 2c0 8.8 7.2 16 16 16a2 2 0 0 0 2-2v-2l-5-2-1.6 2.1a13 13 0 0 1-7.5-7.5L9 8 7 3Z" />
    </svg>
  );
}

function AlertIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 3h8l5 5v8l-5 5H8l-5-5V8l5-5Zm4 4v6m0 4h.01" />
    </svg>
  );
}
