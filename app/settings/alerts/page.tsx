import type { Metadata } from "next";
import { SettingsHeader } from "../settings-ui";
import { TabBar } from "../../tab-bar";
import { AlertsEditor } from "./alerts-editor";
import "../settings.css";

export const metadata: Metadata = { title: "Alerts & messages" };

export default function AlertsPage() {
  return (
    <main className="screen tools-screen settings-screen">
      <SettingsHeader title="Alerts & messages" back />
      <AlertsEditor />
      <TabBar current="/settings" />
    </main>
  );
}
