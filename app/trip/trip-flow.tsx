"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import { TabBar } from "../tab-bar";
import { startYellowSignal, useYellowSignal } from "../yellow-signal/session";
import {
  closeTrip, finishTrip, formatArrival, reviewTrip, sampleTrip, saveTripDraft, startTrip, useTripState,
  type TripDetails,
} from "./trip-details";
import { modeIcons, PlatePhoto, TripForm } from "./trip-form";
import { TripIcon, TripMap } from "./trip-map";

const home = "/trip";
const plan = "/trip?step=plan";
const review = "/trip?step=review";

export function TripHome({ returnTo, returnLabel, practice = false }: { returnTo?: string; returnLabel?: string; practice?: boolean }) {
  return (
    <main className="screen trip-screen trip-home">
      <TripMap>
        <div className="trip-map-header">
          <h1 tabIndex={-1}>Trip</h1>
          <span>{practice ? "Practice map" : "No active journey"}</span>
        </div>
      </TripMap>
      <section className="trip-home-panel" aria-labelledby="trip-location">
        <div className="trip-location-label"><TripIcon name="locate" /> Sample current location</div>
        <h2 id="trip-location">{sampleTrip.origin}</h2>
        <p>North Campus, Delhi</p>
        {returnTo && <Link className="trip-map-return" href={returnTo}><TripIcon name="back" />{returnLabel}</Link>}
        {!practice && <Link className="tool-button primary-tool trip-button trip-button-primary" href={plan} scroll={false}>
          Plan a journey <TripIcon name="arrow" />
        </Link>}
      </section>
      {!practice && <TabBar current="/trip" />}
    </main>
  );
}

function TripHeader({ title, back, backLabel, description }: {
  title: string; back?: string; backLabel?: string; description?: string;
}) {
  return (
    <header className="trip-header">
      {back && <Link className="trip-back" href={back} aria-label={backLabel} scroll={false}><TripIcon name="back" /></Link>}
      <div>
        <h1 tabIndex={-1}>{title}</h1>
        {description && <p>{description}</p>}
      </div>
    </header>
  );
}

function RideDetails({ trip }: { trip: TripDetails }) {
  if (trip.mode === "Metro" && (trip.line || trip.direction || trip.boarding || trip.exit)) {
    return (
      <dl className="trip-ride-summary">
        {trip.line && <div><dt>Line</dt><dd>{trip.line}</dd></div>}
        {trip.direction && <div><dt>Towards</dt><dd>{trip.direction}</dd></div>}
        {trip.boarding && <div><dt>Board at</dt><dd>{trip.boarding}</dd></div>}
        {trip.exit && <div><dt>Exit at</dt><dd>{trip.exit}</dd></div>}
      </dl>
    );
  }
  if (trip.mode === "Cab / Auto" && (trip.plate || trip.platePhoto)) {
    return (
      <div className="trip-vehicle-summary">
        {trip.plate && <p>Number plate <strong>{trip.plate}</strong></p>}
        {trip.platePhoto && <PlatePhoto photo={trip.platePhoto} />}
      </div>
    );
  }
  if (trip.mode === "Bus" && trip.busRoute) {
    return <dl className="trip-ride-summary"><div><dt>Bus route</dt><dd>{trip.busRoute}</dd></div></dl>;
  }
  return null;
}

function JourneySummary({ trip }: { trip: TripDetails }) {
  return (
    <section className="trip-journey-summary" aria-label="Journey details">
      <div className="trip-summary-top">
        <span className="trip-summary-mode"><TripIcon name={modeIcons[trip.mode]} />{trip.mode}</span>
        <div className="trip-summary-arrival">
          <span>Expected arrival</span>
          <time dateTime={trip.arrival}>{formatArrival(trip.arrival)}</time>
        </div>
      </div>
      <dl className="trip-stops">
        <div><dt>Start</dt><dd>{trip.origin}</dd></div>
        <div><dt>Destination</dt><dd>{trip.destination}</dd></div>
      </dl>
      <RideDetails trip={trip} />
    </section>
  );
}

function JourneyActions({ onFinish }: { onFinish: (status: "arrived" | "ended") => void }) {
  const router = useRouter();
  const { session } = useYellowSignal();
  const endDialog = useRef<HTMLDialogElement>(null);
  return (
    <div className="trip-active-actions">
      <button className="trip-yellow" type="button" onClick={() => { startYellowSignal(); router.push("/yellow-signal"); }}>
        <TripIcon name="clock" />
        <span><strong>Yellow Signal</strong><small>{session ? "Safety check-ins are on" : "Safety check-ins are off"}</small></span>
        <span className="trip-yellow-action">{session ? "Open" : "Turn on"} <TripIcon name="chevron" /></span>
      </button>
      <button className="tool-button primary-tool trip-button trip-button-primary" type="button" onClick={() => onFinish("arrived")}>
        Mark as arrived <TripIcon name="check" />
      </button>
      <button className="trip-button trip-button-quiet" type="button" onClick={() => endDialog.current?.showModal()}>End journey</button>
      <dialog ref={endDialog} className="app-dialog trip-dialog" aria-labelledby="trip-end-heading">
        <h2 id="trip-end-heading">End this journey?</h2>
        <p>The journey will be closed without marking you as arrived.</p>
        {session && <p>Yellow Signal check-ins will continue until you end them separately.</p>}
        <form method="dialog">
          <button type="submit" autoFocus>Keep journey active</button>
          <button type="button" className="trip-dialog-confirm" onClick={() => {
            endDialog.current?.close();
            onFinish("ended");
          }}>End journey</button>
        </form>
      </dialog>
    </div>
  );
}

function JourneyComplete({ status }: { status: "arrived" | "ended" }) {
  const { session } = useYellowSignal();
  return (
    <main className="screen trip-screen trip-inner trip-completion">
      <TripHeader title={status === "arrived" ? "Arrival confirmed" : "Journey ended"} />
      {session && <div className="trip-complete-note">
        <p>Yellow Signal check-ins are still on.</p>
        <Link href="/yellow-signal">Open Yellow Signal <TripIcon name="chevron" /></Link>
      </div>}
      <button className="tool-button primary-tool trip-button trip-button-primary" type="button" onClick={closeTrip}>Back to Trip <TripIcon name="arrow" /></button>
      <TabBar current="/trip" />
    </main>
  );
}

export function TripFlow() {
  const router = useRouter();
  const params = useSearchParams();
  const step = params.get("step");
  const from = params.get("from");
  const practice = params.get("practice") === "1";
  const returnTo = from === "red" ? (practice ? "/active-alert?practice=1" : "/active-alert") :
    from === "yellow" ? (practice ? "/settings/practice-check-in" : "/yellow-signal") : undefined;
  const returnLabel = returnTo ? (from === "red" ? "Back to Red Signal" : "Back to Yellow Signal") : undefined;
  const { draft, reviewed, journey } = useTripState();
  const screen = journey?.status === "active" ? "active" : returnTo ? "home" :
    journey?.status ?? (step === "review" ? (reviewed ? "review" : "plan") : step === "plan" ? "plan" : "home");
  const wrapper = useRef<HTMLDivElement>(null);
  const previousScreen = useRef(screen);

  useEffect(() => {
    if (screen === previousScreen.current) return;
    previousScreen.current = screen;
    window.scrollTo(0, 0);
    wrapper.current?.querySelector("h1")?.focus({ preventScroll: true });
  }, [screen]);

  if (practice) return <TripHome practice returnTo={returnTo ?? "/settings/practice"} returnLabel={returnLabel ?? "Back to Practice Mode"} />;

  let content: ReactNode;
  if (journey?.status === "active" || screen === "review") {
    const active = journey?.status === "active";
    const trip = active ? journey.trip : draft;
    content = (
      <main className="screen trip-screen trip-inner trip-review">
        <TripHeader title={active ? "Journey in progress" : "Review journey"} back={active ? returnTo : plan}
          backLabel={active ? returnLabel : "Edit journey plan"} />
        <TripMap trip={trip} />
        {active && <p className="trip-sharing-status">
          <TripIcon name="locate" />
          {journey.sharingWith ? `Sharing live location with ${journey.sharingWith}` : "Location sharing off · No primary contacts"}
        </p>}
        <JourneySummary trip={trip} />
        {active ? <>
          <JourneyActions onFinish={status => {
            finishTrip(status);
            if (returnTo) router.replace(home, { scroll: false });
          }} />
          <TabBar current="/trip" />
        </> : <div className="trip-review-actions">
          <Link className="trip-button trip-button-secondary" href={plan} scroll={false}>Edit plan</Link>
          <button className="tool-button primary-tool trip-button trip-button-primary" type="button" onClick={() => {
            startTrip();
            router.replace(home, { scroll: false });
          }}>Start journey <TripIcon name="arrow" /></button>
        </div>}
      </main>
    );
  } else if (journey && !returnTo) {
    content = <JourneyComplete status={journey.status} />;
  } else if (screen === "plan") {
    content = (
      <main className="screen trip-screen trip-inner trip-planner">
        <TripHeader title="Plan a journey" back={home} backLabel="Back to Trip" />
        <TripForm draft={draft} onChange={saveTripDraft} onPreview={trip => {
          reviewTrip(trip);
          router.push(review, { scroll: false });
        }} />
      </main>
    );
  } else {
    content = <TripHome returnTo={returnTo} returnLabel={returnLabel} />;
  }
  return <div ref={wrapper}>{content}</div>;
}
