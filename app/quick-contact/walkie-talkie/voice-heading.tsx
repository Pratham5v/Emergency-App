"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

export function VoiceHeading() {
  const params = useSearchParams();
  const from = params.get("from");
  const practice = params.get("practice") === "1";
  const back = from === "red" ? { href: practice ? "/active-alert?practice=1" : "/active-alert", label: "← Red Signal" } :
    from === "yellow" ? { href: practice ? "/settings/practice-check-in" : "/yellow-signal", label: "← Yellow Signal" } :
    practice && from === "quick" ? { href: "/settings/practice/quick-contact", label: "← Practice Quick Contact" } :
    practice ? { href: "/settings/practice", label: "← Practice Mode" } :
    { href: "/quick-contact", label: "← Quick Contact" };

  return (
    <>
      <Link href={back.href} className="tool-back">
        {back.label}
      </Link>
      <h1>{practice ? "Practice Push to talk" : from === "yellow" || from === "red" ? "Push to talk" : "Walkie-talkie"}</h1>
    </>
  );
}
