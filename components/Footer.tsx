import Image from "next/image";
import Link from "next/link";
import { areaPhrase, siteConfig, telHref, whatsappHref } from "@/data/site";
import { getServiceHref, services } from "@/data/services";
import { TrackedLink } from "@/components/TrackedLink";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-line bg-ink text-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-3">
        <div>
          <Image
            src="/brand/logo-horizontal-on-dark.webp"
            alt={siteConfig.brandName}
            width={988}
            height={251}
            className="h-12 w-auto md:h-14"
          />
          <p className="mt-3 text-white/80">
            Home and office services in {areaPhrase()}.
          </p>
          <p className="mt-3 text-sm text-white/70">Address: {siteConfig.address}</p>
          <p className="text-sm text-white/70">Hours: {siteConfig.hours}</p>
          <p className="text-sm text-white/70">{siteConfig.hoursClosed}</p>
        </div>
        <div>
          <p className="font-semibold">Services</p>
          <ul className="mt-3 space-y-2">
            {services.map((service) => (
              <li key={service.slug}>
                <Link href={getServiceHref(service)} className="text-white/85 hover:underline">
                  {service.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="font-semibold">Contact</p>
          <ul className="mt-3 space-y-2 text-white/85">
            <li>
              Phone:{" "}
              <TrackedLink href={telHref()} event="call_click" className="underline">
                {siteConfig.phoneDisplay}
              </TrackedLink>
            </li>
            <li>
              WhatsApp:{" "}
              <TrackedLink href={whatsappHref()} event="whatsapp_click" className="underline">
                {siteConfig.whatsappDisplay}
              </TrackedLink>
            </li>
            <li>
              Email:{" "}
              <a href={`mailto:${siteConfig.email}`} className="underline">
                {siteConfig.email}
              </a>
            </li>
            <li>
              <Link href="/privacy-policy" className="underline">
                Privacy policy
              </Link>
            </li>
            <li>
              <Link href="/login" className="underline">
                Customer login
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
