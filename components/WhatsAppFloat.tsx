"use client";

import { usePathname } from "next/navigation";
import { whatsappHref } from "@/data/site";
import { TrackedLink } from "@/components/TrackedLink";

export function WhatsAppFloat({ serviceName }: { serviceName?: string }) {
  const pathname = usePathname();
  if (pathname.startsWith("/enquire")) {
    return null;
  }

  return (
    <TrackedLink
      href={whatsappHref(serviceName)}
      event="whatsapp_click"
      service={serviceName}
      className="fixed bottom-24 right-4 z-40 hidden min-h-14 items-center rounded-full bg-whatsapp px-4 font-semibold text-white shadow-lg md:inline-flex md:bottom-6"
    >
      WhatsApp
    </TrackedLink>
  );
}
