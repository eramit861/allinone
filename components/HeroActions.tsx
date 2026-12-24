"use client";

import { useState } from "react";
import { whatsappHref } from "@/data/site";
import { QuoteDialog } from "@/components/QuoteDialog";
import { TrackedLink } from "@/components/TrackedLink";

export function HeroActions({ serviceName }: { serviceName?: string }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          className="inline-flex min-h-12 items-center justify-center rounded-xl bg-saffron px-5 py-3 text-base font-semibold text-ink hover:bg-saffron-dark"
          onClick={() => setOpen(true)}
        >
          Click here to discuss your requirement
        </button>
        <TrackedLink
          href={whatsappHref(serviceName)}
          event="whatsapp_click"
          service={serviceName}
          className="inline-flex min-h-12 items-center justify-center rounded-xl bg-whatsapp px-5 py-3 text-base font-semibold text-white"
        >
          WhatsApp us
        </TrackedLink>
      </div>
      <QuoteDialog open={open} onClose={() => setOpen(false)} defaultService={serviceName} />
    </>
  );
}
