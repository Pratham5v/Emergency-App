"use client";

import Link, { useLinkStatus } from "next/link";

function SosLinkLabel() {
  const { pending } = useLinkStatus();
  return <span data-opening={pending ? "" : undefined}>{pending ? "Opening countdown…" : "Alert trusted contacts"}</span>;
}

export function SosLink() {
  return (
    <Link className="sos" href="/sos-countdown" aria-label="SOS, start countdown">
      <strong>SOS</strong>
      <SosLinkLabel />
    </Link>
  );
}
