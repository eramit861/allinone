"use client";

import { usePathname } from "next/navigation";
import { telHref, whatsappHref } from "@/data/site";
import { TrackedLink } from "@/components/TrackedLink";

export function MobileCtaBar({ serviceName }: { serviceName?: string }) {
  const pathname = usePathname();
  if (pathname.startsWith("/enquire")) {
    return null;
  }

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white p-2 md:hidden">
      <div className="grid grid-cols-2 gap-2">
        <TrackedLink
          href={telHref()}
          event="call_click"
          service={serviceName}
          className="inline-flex min-h-12 items-center justify-center rounded-xl bg-teal font-semibold text-white"
        >
          Call
        </TrackedLink>
        <TrackedLink
          href={whatsappHref(serviceName)}
          event="whatsapp_click"
          service={serviceName}
          className="inline-flex min-h-12 items-center justify-center rounded-xl bg-whatsapp font-semibold text-white"
        >
          WhatsApp
        </TrackedLink>
      </div>
    </div>
  );
}
