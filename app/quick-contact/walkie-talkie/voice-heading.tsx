"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

export function VoiceHeading() {
  const params = useSearchParams();
  const fromYellow = params.get("from") === "yellow";
  const fromRed = params.get("from") === "red";
  const practice = params.get("practice") === "1";
  const back = fromRed ? { href: practice ? "/active-alert?practice=1" : "/active-alert", label: "← Red Signal" } :
    practice ? { href: "/settings", label: "← Settings" } :
    fromYellow ? { href: "/yellow-signal", label: "← Yellow Signal" } :
    { href: "/quick-contact", label: "← Quick Contact" };

  return (
    <>
      <Link href={back.href} className="tool-back">
        {back.label}
      </Link>
      <h1>{practice ? "Practice Push to talk" : fromYellow || fromRed ? "Push to talk" : "Walkie-talkie"}</h1>
    </>
  );
}
