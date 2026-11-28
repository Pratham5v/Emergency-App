"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCheckInMinutes, useYellowSignal } from "../yellow-signal/session";
import { formatContactNames, primaryContacts } from "../quick-contact/contacts";
import { savePreferences, usePreferences } from "./preferences";

import { SettingsIcon, SettingsSheet } from "./settings-ui";

type Panel = "location" | "notifications" | "practice" | "activation" | "privacy" | "accessibility";
const titles: Record<Panel, string> = {
  location: "Location access", notifications: "Notifications", practice: "Practice Mode",
  activation: "Activation", privacy: "Recording & privacy", accessibility: "Language & accessibility",
};
const permissionLabels = {
  granted: "Allowed", denied: "Blocked", prompt: "Needs permission", unknown: "Not checked",
};

export function SettingsOverview() {
  const [panel, setPanel] = useState<Panel | null>(null);
  const [locationState, setLocationState] = useState<PermissionState | "unknown">("unknown");
  const [notificationAccess, setNotificationAccess] = useState("Not checked");
  const [result, setResult] = useState("");
  const { contacts, sosSeconds, reminders, language, largeText } = usePreferences();
  const checkInMinutes = useCheckInMinutes();
  const { session } = useYellowSignal();
  const primaryCount = primaryContacts(contacts).length;
  const sharingContact = formatContactNames(primaryContacts(session?.contacts ?? contacts));

  useEffect(() => {
    function refresh() {
      navigator.permissions?.query({ name: "geolocation" }).then(status => setLocationState(status.state)).catch(() => {});
      setNotificationAccess(typeof Notification === "undefined" ? "Unavailable" :
        Notification.permission === "granted" ? "Allowed" : Notification.permission === "denied" ? "Blocked" : "Needs permission");
    }
    refresh();
    window.addEventListener("focus", refresh);
    return () => window.removeEventListener("focus", refresh);
  }, []);

  function open(next: Panel) {
    setResult("");
    setPanel(next);
  }

  function testLocation() {
    if (!navigator.geolocation) {
      setResult("Location is unavailable on this device.");
      return;
    }
    setResult("Checking location access…");
    navigator.geolocation.getCurrentPosition(() => {
      setLocationState("granted");
      setResult("Location test passed.");
    }, error => {
      if (error.code === error.PERMISSION_DENIED) setLocationState("denied");
      setResult("Location test could not get a position.");
    }, { timeout: 8000 });
  }

  const attention = Number(locationState !== "granted") + Number(!primaryCount) + Number(notificationAccess !== "Allowed");
  const close = () => setPanel(null);
  const sections = [
    { panel: "activation", icon: "bolt", summary: "On-screen SOS" },
    { panel: "privacy", icon: "shield", summary: session && sharingContact ? "Location shared with " + sharingContact : "Audio recording off" },
    { panel: "accessibility", icon: "language", summary: (language === "hi" ? "Hindi first" : "English first") + (largeText ? " · Larger text" : " · Standard text") },
  ] as const;

  return (
    <div className="settings-content settings-overview">
      <section className="settings-checklist" aria-labelledby="safety-check-title">
        <div className="settings-check-heading">
          <div className="settings-check-title">
            <span className="settings-tile-icon"><SettingsIcon name="shield" /></span>
            <h2 id="safety-check-title">Safety check</h2>
          </div>
          <span className={attention ? "settings-attention" : "settings-checked"} role="status">
            {attention ? attention + (attention === 1 ? " needs attention" : " need attention") : "Checks complete"}
          </span>
        </div>
        <button className="settings-value-row" type="button" aria-haspopup="dialog" onClick={() => open("location")}>
          <SettingsIcon name="location" /><span>Location access</span>
          <b className={locationState !== "granted" ? "settings-row-attention" : undefined}>{permissionLabels[locationState]}</b>
          <SettingsIcon name="chevron" />
        </button>
        <Link className="settings-value-row" href="/settings/trusted-contacts">
          <SettingsIcon name="people" /><span>Trusted contacts</span>
          <b className={!primaryCount ? "settings-row-attention" : undefined}>{primaryCount ? contacts.length + " set" : "Needs setup"}</b>
          <SettingsIcon name="chevron" />
        </Link>
        <button className="settings-value-row" type="button" aria-haspopup="dialog" onClick={() => open("notifications")}>
          <SettingsIcon name="bell" /><span>Notifications</span>
          <b className={notificationAccess !== "Allowed" ? "settings-row-attention" : undefined}>{notificationAccess}</b>
          <SettingsIcon name="chevron" />
        </button>
      </section>

      <button className="settings-practice" type="button" aria-haspopup="dialog" onClick={() => open("practice")}>
        <span className="settings-tile-icon"><SettingsIcon name="practice" /></span>
        <span className="settings-row-copy"><b>Practice Mode</b><small>Rehearse SOS, check-ins and Push to talk</small></span>
        <SettingsIcon name="chevron" />
      </button>

      <section className="settings-section settings-preferences" aria-labelledby="safety-preferences">
        <h2 id="safety-preferences">Preferences</h2>
        <div className="settings-group">
          <Link className="settings-nav-row" href="/settings/trusted-contacts">
            <SettingsIcon name="people" /><span className="settings-row-copy"><b>Trusted contacts</b><small>{contacts.length ? primaryCount + " primary · " + (contacts.length - primaryCount) + " secondary" : "Add a trusted contact"}</small></span><SettingsIcon name="chevron" />
          </Link>
          <Link className="settings-nav-row" href="/settings/alerts">
            <SettingsIcon name="bell" /><span className="settings-row-copy"><b>Alerts &amp; messages</b><small>{sosSeconds}-second SOS · Yellow every {checkInMinutes} min</small></span><SettingsIcon name="chevron" />
          </Link>
          {sections.map(({ panel, icon, summary }) => (
            <button className="settings-nav-row" type="button" key={panel} aria-haspopup="dialog" onClick={() => open(panel)}>
              <SettingsIcon name={icon} /><span className="settings-row-copy"><b>{titles[panel]}</b><small>{summary}</small></span><SettingsIcon name="chevron" />
            </button>
          ))}
        </div>
      </section>

      <SettingsSheet title={panel ? titles[panel] : null} onClose={close}>
        {panel === "practice" && (
          <div className="settings-sheet-stack">
            <p>Rehearse without sending calls or alerts.</p>
            <div className="settings-group">
              <Link href="/sos-countdown?practice=1" className="settings-nav-row" onClick={close}>
                <SettingsIcon name="bolt" /><span className="settings-row-copy"><b>Practice SOS</b><small>Start or cancel the countdown</small></span><SettingsIcon name="chevron" />
              </Link>
              <Link href="/settings/practice-check-in" className="settings-nav-row" onClick={close}>
                <SettingsIcon name="clock" /><span className="settings-row-copy"><b>Practice a check-in</b><small>Respond or let the timer run out</small></span><SettingsIcon name="chevron" />
              </Link>
              <Link href="/quick-contact/walkie-talkie?practice=1" className="settings-nav-row" onClick={close}>
                <SettingsIcon name="voice" /><span className="settings-row-copy"><b>Practice Push to talk</b><small>Record a short voice message</small></span><SettingsIcon name="chevron" />
              </Link>
            </div>
            <p className="settings-note">Use a short voice message to get someone’s attention. Move to a call for the conversation.</p>
          </div>
        )}
        {panel === "location" && (
          <div className="settings-sheet-stack">
            <div className="settings-state"><SettingsIcon name="location" /><span>Device permission</span><b>{permissionLabels[locationState]}</b></div>
            <p>A location test checks whether this device can get a position.</p>
            <button className="settings-action settings-action-primary" type="button" onClick={testLocation}>Test location access</button>
          </div>
        )}
        {panel === "notifications" && (
          <div className="settings-sheet-stack">
            <div className="settings-state"><SettingsIcon name="bell" /><span>Device permission</span><b>{notificationAccess}</b></div>
            <button className="settings-toggle" type="button" role="switch" aria-checked={reminders} onClick={() => savePreferences({ reminders: !reminders })}>
              <span className="settings-row-copy"><b>Safety reminders</b><small>In-app check-in prompts</small></span><span className="settings-switch" aria-hidden="true" />
            </button>
            {notificationAccess === "Needs permission" && <button className="settings-action" type="button" onClick={async () => {
              try {
                const state = await Notification.requestPermission();
                setNotificationAccess(state === "granted" ? "Allowed" : state === "denied" ? "Blocked" : "Needs permission");
              } catch { setResult("This device could not change notification permission."); }
            }}>Request device permission</button>}
            <button className="settings-action" type="button" onClick={() => setResult("In-app test reminder received.")}>Test an in-app reminder</button>
          </div>
        )}
        {panel === "activation" && (
          <div className="settings-sheet-stack">
            <div className="settings-state"><SettingsIcon name="bolt" /><span>On-screen SOS</span><b>Available</b></div>
            <p>Press SOS on Home to start the countdown. Screen-free gestures and Bluetooth triggers aren’t available on this setup.</p>
            <Link href="/" className="settings-action settings-action-primary" onClick={close}>Open Home</Link>
          </div>
        )}
        {panel === "privacy" && (
          <div className="settings-sheet-stack">
            <div className="settings-state"><SettingsIcon name="voice" /><span>Audio recording</span><b>Off</b></div>
            <div className="settings-group">
              {session && <Link className="settings-nav-row" href="/yellow-signal" onClick={close}>
                <SettingsIcon name="location" /><span className="settings-row-copy"><b>Yellow Signal sharing</b><small>{sharingContact ? sharingContact + " can see your location until you end the session" : "No recipients"}</small></span><SettingsIcon name="chevron" />
              </Link>}
              <Link className="settings-nav-row" href="/quick-contact" onClick={close}>
                <SettingsIcon name="people" /><span className="settings-row-copy"><b>Quick Contact sharing</b><small>Selected contacts · up to 15 minutes</small></span><SettingsIcon name="chevron" />
              </Link>
            </div>
            <p className="settings-note">Use the sharing controls on each screen to stop sharing.</p>
          </div>
        )}
        {panel === "accessibility" && (
          <div className="settings-sheet-stack">
            <fieldset className="settings-choice">
              <legend>Nearby help language</legend>
              <p>Choose which language appears first on the bilingual help screen.</p>
              <div>
                <button type="button" aria-pressed={language === "en"} onClick={() => savePreferences({ language: "en" })}>English first</button>
                <button type="button" aria-pressed={language === "hi"} onClick={() => savePreferences({ language: "hi" })}>Hindi first</button>
              </div>
            </fieldset>
            <button className="settings-toggle" type="button" role="switch" aria-checked={largeText} onClick={() => savePreferences({ largeText: !largeText })}>
              <span className="settings-row-copy"><b>Larger text</b><small>Increase the size of text and controls</small></span><span className="settings-switch" aria-hidden="true" />
            </button>
          </div>
        )}
        {result && <p className="settings-result" role="status">{result}</p>}
      </SettingsSheet>
    </div>
  );
}
