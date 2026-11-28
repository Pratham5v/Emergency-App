import type { Metadata } from "next";
import { TabBar } from "../tab-bar";
import { SettingsOverview } from "./settings-overview";
import "./settings.css";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <main className="screen tools-screen settings-screen">
      <header className="settings-header">
        <h1>Settings</h1>
        <span>Prototype</span>
      </header>
      <SettingsOverview />
      <TabBar current="/settings" />
    </main>
  );
}
