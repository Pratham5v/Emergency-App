import { useId, type ReactNode } from "react";
import { sampleTrip, type TripDetails } from "./trip-details";

const iconPaths = {
  arrow: "M4 12h15m-6-6 6 6-6 6",
  mic: "M9 6a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zm-4 6a7 7 0 0 0 14 0m-7 7v3m-3 0h6",
  back: "M20 12H5m6-6-6 6 6 6",
  pin: "M20 10c0 5-8 10-8 10s-8-5-8-10a8 8 0 1 1 16 0Z M15 10a3 3 0 1 0-6 0 3 3 0 1 0 6 0",
  locate: "M12 2v4m0 12v4M2 12h4m12 0h4m-3 0a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-5 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z",
  train: "M6 4h12a2 2 0 0 1 2 2v9a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V6a2 2 0 0 1 2-2Zm-2 7h16M8 18l-2 3m10-3 2 3M8 14h.01m8 0h.01",
  car: "m5 10 2-5h10l2 5m-16 7v-4l2-3h14l2 3v4H3Zm2 0v3m14-3v3M7 14h.01m10 0h.01",
  bus: "M5 4h14a2 2 0 0 1 2 2v12H3V6a2 2 0 0 1 2-2Zm-2 7h18M6 18v3m12-3v3M7 15h.01m10 0h.01",
  walk: "M14 5a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm-1 4-3 5 4 3 1 4m-5-7-2 4-4 3m2-9 3-4 4 1 3 4h4",
  clock: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-5v5l3 2",
  camera: "M3 7h4l2-3h6l2 3h4v13H3V7Zm13 6a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z",
  check: "m5 12 4 4L19 6",
  chevron: "m9 6 6 6-6 6",
};

export function TripIcon({ name }: { name: keyof typeof iconPaths }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="trip-icon" fill="none"
      stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d={iconPaths[name]} />
    </svg>
  );
}

const blocks = "M9 99l47 3-3 34-49 3zm57 4 43 3-4 33-44-3zm54 5 48 4-3 35-49-6zm57 5 53-3-2 35-54 4zm67-8 42-15 17 38-60 18zM7 159l44-5-4 45-49 10zm54-4 42 3-5 39-43 3zm54 4 52 6-5 38-52-4zm63 7 48-4-4 43-51-1zm59-6 64-16 17 41-88 20zm91 52 23-17 45 7v40l-43-7zM12 228l43-11 35 6-7 35-54 4zm91-2 55 2-6 38-58-6zm66 4 50 3-5 36-51-2zm62 0 85-16 15 27-27 34-79-4zM37 277l43-6-9 33-19 15zm55-5 57 6-6 39-62-7zm67 9 51 4-13 34-45 1zm64 3 70 6-25 32-58-1zm82 22 32-45 67 21v28l-50 6zM18 330l44-12 22 16-5 38H10zm78-1 53 3-8 41-48 4zm64 5 40-5-10 44-41 1zm41 35 11-37 54 2 25 45zm83-34 65-7 57 24v48l-86-15z";
const streets = "M-8 148 50 144 111 146 176 154 236 150 305 134 354 112 415 104M-7 218 55 208 103 207 165 214 227 216 316 197 355 179 409 185M-10 313 72 269 152 272 219 277 302 282 352 254 411 264M-10 382 85 322 145 326 203 324 273 328 351 322 414 340M61 56 55 150 51 207 79 269 72 316 48 405M123 45 112 146 102 208 86 266 83 323 80 404M184 59 174 149 166 212 154 272 146 325 141 404M246 62 234 150 225 216 220 275 203 324 187 405M281 32 291 88 312 139 332 196 354 254 350 322 373 407M339 50 356 108 355 179 386 222 414 231M302 282 274 328 316 403M-9 263 32 267 71 270";
const mainRoad = "M-12 121C36 117 79 111 118 116s76 17 120 11 72-31 111-31l65 6M-9 366c39-3 76-19 112-23s69 1 111 5 82-13 119-12 58 17 82 28";

export function TripMap({ trip, children }: { trip?: TripDetails; children?: ReactNode }) {
  const grid = useId();
  const showNeighborhood = !trip ||
    (trip.origin.toLowerCase() === sampleTrip.origin.toLowerCase() &&
      trip.destination.toLowerCase() === sampleTrip.destination.toLowerCase());
  const origin = showNeighborhood ? { x: 275, y: 256 } : { x: 104, y: 258 };
  const destination = showNeighborhood ? { x: 136, y: 109 } : { x: 287, y: 111 };
  const route = showNeighborhood
    ? "M275 256 256 220 220 193 178 172 160 133 136 109"
    : "M104 258H153Q164 258 164 247V205Q164 194 175 194H223Q234 194 234 183V122Q234 111 245 111H287";

  return (
    <figure className={`trip-map ${trip ? "trip-map-route" : "trip-map-location"}`}>
      <svg className="trip-map-canvas" viewBox="0 0 400 400" preserveAspectRatio="none"
        role="img" aria-label={trip ? `Illustrated route from ${trip.origin} to ${trip.destination}` : "Illustrated map centred on Vishwavidyalaya Metro"}>
        <defs>
          <pattern id={grid} width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M0 24V0h24" fill="none" stroke="#c7d7df" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="400" height="400" fill="#e7eff2" />
        {showNeighborhood ? (
          <>
            <path d="M-5 0h137l-18 89-52 6L0 84Zm260 0h145v101l-42-11-31 6-35-25ZM0 272l32-1 43 17-6 29-69 46Zm220 84 54-18 25 48-20 14h-70Z"
              fill="#d3e1dc" />
            <path d={blocks} fill="#dbe5e9" stroke="#eef3f4" strokeWidth="1.6" />
            <path d={streets} fill="none" stroke="#f8fbfc" strokeWidth="5" strokeLinejoin="round" />
            <path d={mainRoad} fill="none" stroke="#c8d5db" strokeWidth="10" />
            <path d={mainRoad} fill="none" stroke="#f8fbfc" strokeWidth="8" />
          </>
        ) : <rect width="400" height="400" fill={`url(#${grid})`} />}
        {trip && (
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d={route} stroke="#f8fbfc" strokeWidth="11" vectorEffect="non-scaling-stroke" />
            <path d={route} stroke="#18567f" strokeWidth="5" vectorEffect="non-scaling-stroke" />
          </g>
        )}
      </svg>
      {showNeighborhood && <div className="trip-map-landmarks" aria-hidden="true">
        {!trip && <span className="trip-map-gtb">GTB Nagar</span>}
        <span className="trip-map-campus">North Campus</span>
        <span className="trip-map-ridge">Kamla Nehru<br />Ridge</span>
      </div>}
      <div className="trip-map-point trip-map-start" aria-hidden="true"
        style={{ left: origin.x / 4 + "%", top: origin.y / 4 + "%" }}>
        <span className="trip-map-marker" />
        {trip && <span className="trip-map-point-label">Start</span>}
      </div>
      {trip && <div className="trip-map-point trip-map-end" aria-hidden="true"
        style={{ left: destination.x / 4 + "%", top: destination.y / 4 + "%" }}>
        <span className="trip-map-marker" />
        <span className="trip-map-point-label">Destination</span>
      </div>}
      {children}
      <figcaption className="trip-map-caption">{trip ? "Illustrated route" : "Illustrated map"}</figcaption>
    </figure>
  );
}
