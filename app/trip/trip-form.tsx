"use client";

import { useEffect, useState, type FormEvent } from "react";
import { sampleTrip, travelModes, type TripDetails } from "./trip-details";
import { TripIcon } from "./trip-map";

export const modeIcons = {
  Metro: "train",
  "Cab / Auto": "car",
  Bus: "bus",
  Walking: "walk",
} as const;

export function PlatePhoto({ photo }: { photo: File }) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    const imageUrl = URL.createObjectURL(photo);
    setUrl(imageUrl);
    return () => URL.revokeObjectURL(imageUrl);
  }, [photo]);

  return (
    <div className="trip-photo">
      {url && <img src={url} alt="" width={58} height={44} />}
      <span>Plate photo added <small>{photo.name}</small></span>
    </div>
  );
}

export function TripForm({ draft, onChange, onPreview }: {
  draft: TripDetails;
  onChange: (trip: TripDetails) => void;
  onPreview: (trip: TripDetails) => void;
}) {
  const [error, setError] = useState("");
  const [locationStatus, setLocationStatus] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const origin = draft.origin.trim();
    const destination = draft.destination.trim();
    if (!origin || !destination) {
      setError("Enter a start location and destination.");
      event.currentTarget.querySelector<HTMLInputElement>(origin ? "#trip-destination" : "#trip-origin")?.focus();
      return;
    }
    setError("");
    onPreview({
      ...draft, origin, destination, line: draft.line.trim(), direction: draft.direction.trim(),
      boarding: draft.boarding.trim(), exit: draft.exit.trim(), plate: draft.plate.trim(), busRoute: draft.busRoute.trim(),
    });
  }

  return (
    <form className="trip-form" onSubmit={submit}>
      <div className="trip-place-fields">
        <div className="trip-place">
          <TripIcon name="locate" />
          <div>
            <label htmlFor="trip-origin">Start location</label>
            <input id="trip-origin" name="origin" value={draft.origin} maxLength={100} required
              onChange={event => { setLocationStatus(""); onChange({ ...draft, origin: event.target.value }); }} />
          </div>
          <button type="button" className="trip-inline-action"
            onClick={() => { onChange({ ...draft, origin: sampleTrip.origin }); setLocationStatus("Sample location applied."); }}>
            Use current<br />location
          </button>
        </div>
        <div className="trip-place">
          <TripIcon name="pin" />
          <div>
            <label htmlFor="trip-destination">Destination</label>
            <input id="trip-destination" name="destination" value={draft.destination} maxLength={100}
              required onChange={event => onChange({ ...draft, destination: event.target.value })} />
          </div>
        </div>
      </div>
      <p className="trip-location-note" role="status">{locationStatus || "Current location uses the prototype’s sample location."}</p>

      <fieldset className="trip-modes">
        <legend>Travel mode</legend>
        <div className="trip-mode-grid">
          {travelModes.map(mode => (
            <label key={mode}>
              <input type="radio" name="travel-mode" value={mode} checked={draft.mode === mode}
                onChange={() => { setError(""); onChange({ ...draft, mode }); }} />
              <span><TripIcon name={modeIcons[mode]} />{mode}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="trip-arrival-field">
        <TripIcon name="clock" />
        <label htmlFor="trip-arrival">Expected arrival</label>
        <input id="trip-arrival" name="arrival" type="time" value={draft.arrival} required
          onChange={event => onChange({ ...draft, arrival: event.target.value })} />
      </div>

      {draft.mode === "Metro" && (
        <fieldset className="trip-ride-fields">
          <legend>Metro details</legend>
          <label>Line <input name="line" value={draft.line} maxLength={48} onChange={event => onChange({ ...draft, line: event.target.value })} /></label>
          <label>Towards <input name="direction" value={draft.direction} maxLength={70} onChange={event => onChange({ ...draft, direction: event.target.value })} /></label>
          <label>Board at <input name="boarding" value={draft.boarding} maxLength={70} onChange={event => onChange({ ...draft, boarding: event.target.value })} /></label>
          <label>Exit at <input name="exit" value={draft.exit} maxLength={70} onChange={event => onChange({ ...draft, exit: event.target.value })} /></label>
        </fieldset>
      )}
      {draft.mode === "Cab / Auto" && (
        <fieldset className="trip-ride-fields">
          <legend>Vehicle details <small>Optional</small></legend>
          <label className="trip-wide">Number plate <input name="plate" autoCapitalize="characters" maxLength={20}
            placeholder="Enter plate number" value={draft.plate} onChange={event => onChange({ ...draft, plate: event.target.value.toUpperCase() })} /></label>
          <div className="trip-wide trip-photo-controls">
            <label className="trip-file">
              <input type="file" accept="image/*" onChange={event => {
                const photo = event.target.files?.[0];
                event.target.value = "";
                if (!photo) return;
                if (!photo.type.startsWith("image/") || photo.size > 10 * 1024 * 1024) {
                  setError("Choose an image up to 10 MB.");
                  return;
                }
                setError("");
                onChange({ ...draft, platePhoto: photo });
              }} />
              <span><TripIcon name="camera" />{draft.platePhoto ? "Replace plate photo" : "Add plate photo"}</span>
            </label>
            {draft.platePhoto && <>
              <button className="trip-inline-action" type="button" onClick={() => {
                setError("");
                onChange({ ...draft, platePhoto: null });
              }}>Remove photo</button>
              <PlatePhoto photo={draft.platePhoto} />
            </>}
          </div>
        </fieldset>
      )}
      {draft.mode === "Bus" && (
        <fieldset className="trip-ride-fields">
          <legend>Bus details <small>Optional</small></legend>
          <label className="trip-wide">Route number <input name="bus-route" value={draft.busRoute} maxLength={28}
            placeholder="Enter route number" onChange={event => onChange({ ...draft, busRoute: event.target.value })} /></label>
        </fieldset>
      )}
      <div className="trip-form-footer">
        {error && <p className="trip-error" role="alert">{error}</p>}
        <button type="submit" className="tool-button primary-tool trip-button trip-button-primary">Preview journey <TripIcon name="arrow" /></button>
      </div>
    </form>
  );
}
