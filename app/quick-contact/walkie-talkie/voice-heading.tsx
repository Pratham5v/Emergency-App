"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

export function VoiceHeading() {
  const params = useSearchParams();
  const fromYellow = params.get("from") === "yellow";
  const practice = params.get("practice") === "1";

  return (
    <>
      <Link href={practice ? "/settings" : fromYellow ? "/yellow-signal" : "/quick-contact"} className="tool-back">
        {practice ? "\u2190 Settings" : fromYellow ? "← Yellow Signal" : "← Quick Contact"}
      </Link>
      <h1>{practice ? "Practice Push to talk" : fromYellow ? "Push to talk" : "Walkie-talkie"}</h1>
    </>
  );
}
