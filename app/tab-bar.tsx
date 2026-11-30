"use client";

import Link, { useLinkStatus } from "next/link";

const tabs = [
  { href: "/", label: "Home", icon: "M3 10l9-7 9 7v9a2 2 0 0 1-2 2h-4v-7H9v7H5a2 2 0 0 1-2-2z" },
  { href: "/quick-contact", label: "Quick Contact", icon: "M7 3h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM3 8h4m-4 4h4m-4 4h4m3 1v-1a3 3 0 0 1 3-3h1a3 3 0 0 1 3 3v1m-5-9a2 2 0 1 0 4 0 2 2 0 0 0-4 0" },
  { href: "/trip", label: "Trip", icon: "M8.5 6H17a3 3 0 0 1 0 6H7a3 3 0 0 0 0 6h8.5M3.5 6a2.5 2.5 0 1 0 5 0 2.5 2.5 0 0 0-5 0m12 12a2.5 2.5 0 1 0 5 0 2.5 2.5 0 0 0-5 0" },
  { href: "/settings", label: "Settings", icon: "M10 3h4l.8 2.2 2 .9 2.2-.8 2 3.4-1.7 1.6v2.5l1.7 1.6-2 3.4-2.2-.8-2 .9L14 21h-4l-.8-2.2-2-.9-2.2.8-2-3.4 1.7-1.6v-2.5L3 8.7l2-3.4 2.2.8 2-.9L10 3zM9 12a3 3 0 1 0 6 0 3 3 0 0 0-6 0" },
] as const;

function TabLabel({ children }: { children: string }) {
  const { pending } = useLinkStatus();
  return <span data-tab-pending={pending ? "" : undefined}>{children}</span>;
}

export function TabBar({ current }: { current: typeof tabs[number]["href"] }) {
  return (
    <nav className="tab-bar" aria-label="Main navigation">
      {tabs.map(({ href, label, icon }) => (
        <Link key={href} href={href} aria-current={current === href ? "page" : undefined}>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
            <path d={icon} />
          </svg>
          <TabLabel>{label}</TabLabel>
        </Link>
      ))}
    </nav>
  );
}
