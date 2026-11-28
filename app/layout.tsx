import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { SettingsAppearance } from "./settings/settings-appearance";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Emergency app", template: "%s | Emergency app" },
  description: "Personal safety and trusted-contact tools.",
};

export const viewport: Viewport = { colorScheme: "light", themeColor: "#faf8f3" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body><SettingsAppearance />{children}</body>
    </html>
  );
}
