"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { siteConfig } from "@/data/site";
import { getServiceHref, services } from "@/data/services";
import { HeaderContactIcons } from "@/components/HeaderContactIcons";
import { QuoteDialog } from "@/components/QuoteDialog";

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [quoteOpen, setQuoteOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <Link href="/" className="inline-flex items-center" aria-label={siteConfig.brandName}>
            <Image
              src="/brand/logo-header-tagline.webp"
              alt={`${siteConfig.brandName}. Every service, one call.`}
              width={988}
              height={331}
              priority
              className="h-10 w-auto sm:h-14 md:h-16"
            />
          </Link>

          <div className="ml-auto md:hidden">
            <HeaderContactIcons />
          </div>

          <nav className="hidden items-center gap-6 md:flex" aria-label="Main">
            <div className="relative">
              <button
                type="button"
                className="inline-flex min-h-11 items-center font-semibold"
                aria-expanded={servicesOpen}
                onClick={() => setServicesOpen((value) => !value)}
              >
                Services
              </button>
              {servicesOpen ? (
                <div className="absolute left-0 mt-2 w-64 rounded-xl border border-line bg-white p-2 shadow-lg">
                  {services.map((service) => (
                    <Link
                      key={service.slug}
                      href={getServiceHref(service)}
                      className="block rounded-lg px-3 py-3 hover:bg-sand"
                      onClick={() => setServicesOpen(false)}
                    >
                      {service.name}
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>
            <Link href="/contact" className="inline-flex min-h-11 items-center font-semibold">
              Contact
            </Link>
            <HeaderContactIcons />
            <button
              type="button"
              className="inline-flex min-h-12 items-center rounded-xl bg-saffron px-4 py-2 font-semibold text-ink hover:bg-saffron-dark"
              onClick={() => setQuoteOpen(true)}
            >
              Get a Free Quote
            </button>
          </nav>

          <button
            type="button"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-line md:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((value) => !value)}
          >
            {menuOpen ? (
              <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            )}
          </button>
        </div>

        {menuOpen ? (
          <div id="mobile-menu" className="border-t border-line bg-white px-4 py-4 md:hidden">
            <p className="mb-2 text-sm font-semibold text-muted">Services</p>
            <div className="grid gap-1">
              {services.map((service) => (
                <Link
                  key={service.slug}
                  href={getServiceHref(service)}
                  className="rounded-lg px-3 py-3 hover:bg-sand"
                  onClick={() => setMenuOpen(false)}
                >
                  {service.name}
                </Link>
              ))}
            </div>
            <Link
              href="/contact"
              className="mt-2 block rounded-lg px-3 py-3 font-semibold"
              onClick={() => setMenuOpen(false)}
            >
              Contact
            </Link>
            <button
              type="button"
              className="mt-3 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-saffron px-4 py-3 font-semibold"
              onClick={() => {
                setMenuOpen(false);
                setQuoteOpen(true);
              }}
            >
              Get a Free Quote
            </button>
          </div>
        ) : null}
      </header>
      <QuoteDialog open={quoteOpen} onClose={() => setQuoteOpen(false)} />
    </>
  );
}
