import { useEffect, useState } from "react";
import { useAlertDelivery } from "../../../active-alert/alert-delivery";
import { sampleTrip } from "../../../trip/trip-details";

export const practiceReceiver = "/settings/practice/receiver";
export const sharedPracticeIncident = practiceReceiver + "/incident?view=shared";
export const senderName = "Meera Sharma";
export const senderLocation = sampleTrip.origin;
const time = new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata" });

export function practiceTime(timestamp: number | null) {
  return timestamp === null ? "6:42 PM" : time.format(timestamp).toUpperCase();
}

export function usePracticeIncident(fromDrill: boolean) {
  const alert = useAlertDelivery(fromDrill ? true : null);
  const [ready, setReady] = useState(false);
  useEffect(() => { setReady(true); }, []);
  const recipient = alert?.recipients[0]?.name ?? "Aditi";
  const nearby = fromDrill ? alert?.recipients.slice(1).find(person => person.priority === "secondary")?.name ??
    alert?.recipients[1]?.name : "Kabir";
  const startedAt = alert ? performance.timeOrigin + alert.startedAt : null;
  return { alert, ready, recipient, nearby, startedAt };
}
