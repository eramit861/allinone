import Link from "next/link";
import { whatsappHref } from "@/data/site";
import { TrackedLink } from "@/components/TrackedLink";
import { enquireHref } from "@/lib/enquireHref";

export function HeroActions({
  serviceSlug,
  serviceName,
}: {
  serviceSlug?: string;
  serviceName?: string;
}) {
  return (
    <div className="mt-6 flex flex-col gap-3 sm:flex-row">
      <Link
        href={enquireHref(serviceSlug)}
        className="inline-flex min-h-12 items-center justify-center rounded-xl bg-saffron px-5 py-3 text-base font-semibold text-ink hover:bg-saffron-dark"
      >
        Get a quote
      </Link>
      <TrackedLink
        href={whatsappHref(serviceName)}
        event="whatsapp_click"
        service={serviceName}
        className="inline-flex min-h-12 items-center justify-center rounded-xl bg-whatsapp px-5 py-3 text-base font-semibold text-white"
      >
        WhatsApp us
      </TrackedLink>
    </div>
  );
}
