import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Emergency app", template: "%s | Emergency app" },
  description: "A two-screen prototype for a personal safety app.",
};

export const viewport: Viewport = { colorScheme: "light", themeColor: "#faf8f3" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
