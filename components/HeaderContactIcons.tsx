"use client";

import { siteConfig, telHref, whatsappHref } from "@/data/site";
import { TrackedLink } from "@/components/TrackedLink";

export function HeaderContactIcons() {
  return (
    <div className="flex items-center gap-2">
      <TrackedLink
        href={telHref()}
        event="call_click"
        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-line text-ink"
      >
        <span className="sr-only">Call {siteConfig.phoneDisplay}</span>
        <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M6.5 4.5h3l1.2 3.2-1.8 1.2a12 12 0 0 0 6.2 6.2l1.2-1.8 3.2 1.2v3c0 .8-.7 1.5-1.5 1.5C10.4 19 5 13.6 5 6c0-.8.7-1.5 1.5-1.5Z" />
        </svg>
      </TrackedLink>
      <TrackedLink
        href={whatsappHref()}
        event="whatsapp_click"
        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full bg-whatsapp text-white"
      >
        <span className="sr-only">WhatsApp {siteConfig.whatsappDisplay}</span>
        <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true" fill="currentColor">
          <path d="M12.04 3.5A8.45 8.45 0 0 0 4.7 16.3L3.5 20.5l4.3-1.13A8.45 8.45 0 1 0 12.04 3.5Zm4.86 11.96c-.2.57-1.18 1.05-1.64 1.12-.42.06-.95.09-1.53-.1-.35-.11-.8-.26-1.38-.51-2.43-1.05-4.01-3.5-4.13-3.66-.12-.16-.98-1.3-.98-2.48s.62-1.76.84-2c.22-.24.48-.3.64-.3h.46c.15 0 .35-.06.54.41.2.48.68 1.66.74 1.78.06.12.1.26.02.42-.08.16-.12.26-.24.4-.12.14-.25.31-.36.42-.12.12-.24.24-.1.47.14.22.62 1.02 1.33 1.65 1 .89 1.84 1.17 2.1 1.3.26.12.41.1.56-.06.16-.16.66-.77.84-1.03.18-.26.35-.22.59-.13.24.08 1.52.72 1.78.85.26.13.43.2.5.3.06.12.06.66-.14 1.23Z" />
        </svg>
      </TrackedLink>
    </div>
  );
}
