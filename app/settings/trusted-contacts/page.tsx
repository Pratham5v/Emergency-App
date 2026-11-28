import type { Metadata } from "next";
import { SettingsHeader } from "../settings-ui";
import { TabBar } from "../../tab-bar";
import { ContactsEditor } from "./contacts-editor";
import "../settings.css";

export const metadata: Metadata = { title: "Trusted contacts" };

export default function TrustedContactsPage() {
  return (
    <main className="screen tools-screen settings-screen">
      <SettingsHeader title="Trusted contacts" back />
      <ContactsEditor />
      <TabBar current="/settings" />
    </main>
  );
}
