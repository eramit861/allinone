"use client";

import { trackEvent, type AnalyticsEvent } from "@/lib/analytics";

type Props = {
  href: string;
  event: AnalyticsEvent;
  className?: string;
  children: React.ReactNode;
  service?: string;
};

export function TrackedLink({ href, event, className, children, service }: Props) {
  const external = href.startsWith("http");

  return (
    <a
      href={href}
      className={className}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      onClick={() => trackEvent(event, service ? { service } : undefined)}
    >
      {children}
    </a>
  );
}
