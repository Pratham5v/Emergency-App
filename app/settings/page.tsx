import type { Metadata } from "next";
import { SettingsHeader } from "./settings-ui";
import { TabBar } from "../tab-bar";
import { SettingsOverview } from "./settings-overview";
import "./settings.css";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <main className="screen tools-screen settings-screen">
      <SettingsHeader title="Settings" />
      <SettingsOverview />
      <TabBar current="/settings" />
    </main>
  );
}
