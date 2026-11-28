"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

export function VoiceHeading() {
  const fromYellow = useSearchParams().get("from") === "yellow";

  return (
    <>
      <Link href={fromYellow ? "/yellow-signal" : "/quick-contact"} className="tool-back">
        {fromYellow ? "← Yellow Signal" : "← Quick Contact"}
      </Link>
      <h1>{fromYellow ? "Push to talk" : "Walkie-talkie"}</h1>
    </>
  );
}
