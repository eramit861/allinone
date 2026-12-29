"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { HeroActions } from "@/components/HeroActions";

export type HeroCarouselService = {
  slug: string;
  name: string;
  benefit: string;
  href: string;
  image: string;
  alt: string;
};

type Props = {
  areaPhrase: string;
  services: HeroCarouselService[];
};

const SLIDE_MS = 4500;
const SWIPE_PX = 40;

export function HomeHeroCarousel({ areaPhrase, services }: Props) {
  const labelId = useId();
  const regionRef = useRef<HTMLElement>(null);
  const pointerStartX = useRef<number | null>(null);
  const [index, setIndex] = useState(0);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [focusPaused, setFocusPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const slideCount = services.length;
  const currentService = services[index];
  const autoplayBlocked = hoverPaused || focusPaused || reducedMotion;

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (autoplayBlocked || slideCount < 2) return;

    const timer = window.setTimeout(() => {
      setIndex((value) => (value + 1) % slideCount);
    }, SLIDE_MS);

    return () => window.clearTimeout(timer);
  }, [autoplayBlocked, index, slideCount]);

  function goTo(next: number) {
    setIndex((next + slideCount) % slideCount);
  }

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    pointerStartX.current = event.clientX;
  }

  function onPointerUp(event: React.PointerEvent<HTMLDivElement>) {
    if (pointerStartX.current === null) return;
    const delta = event.clientX - pointerStartX.current;
    pointerStartX.current = null;
    if (Math.abs(delta) < SWIPE_PX) return;
    goTo(delta < 0 ? index + 1 : index - 1);
  }

  return (
    <section
      ref={regionRef}
      className="home-hero"
      aria-roledescription="carousel"
      aria-labelledby={labelId}
      onMouseEnter={() => setHoverPaused(true)}
      onMouseLeave={() => setHoverPaused(false)}
      onFocusCapture={() => setFocusPaused(true)}
      onBlurCapture={(event) => {
        if (!regionRef.current?.contains(event.relatedTarget as Node | null)) {
          setFocusPaused(false);
        }
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          goTo(index - 1);
        }
        if (event.key === "ArrowRight") {
          event.preventDefault();
          goTo(index + 1);
        }
      }}
    >
      <div
        className="home-hero-media"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => {
          pointerStartX.current = null;
        }}
      >
        {services.map((service, serviceIndex) => (
          <div
            key={service.slug}
            className={`home-hero-slide${serviceIndex === index ? " is-active" : ""}`}
            aria-hidden={serviceIndex !== index}
          >
            <Image
              src={service.image}
              alt={service.alt}
              fill
              priority={serviceIndex === 0}
              loading={serviceIndex === 0 ? "eager" : "lazy"}
              className="object-cover"
              sizes="100vw"
            />
          </div>
        ))}

        <div className="home-hero-gradient" />

        <button
          type="button"
          className="home-hero-arrow home-hero-arrow-prev"
          onClick={() => goTo(index - 1)}
          aria-label="Previous service"
        >
          <span aria-hidden="true">‹</span>
        </button>
        <button
          type="button"
          className="home-hero-arrow home-hero-arrow-next"
          onClick={() => goTo(index + 1)}
          aria-label="Next service"
        >
          <span aria-hidden="true">›</span>
        </button>
      </div>

      <div className="home-hero-copy">
        <div className="home-hero-copy-inner">
          <h1 id={labelId} className="home-hero-title">
            Home and office services in {areaPhrase}
          </h1>
          <p className="home-hero-line">
            Cleaning, maid service, car care, shifting and catering.
          </p>
          <p className="sr-only" aria-live="polite">
            {currentService.name}
          </p>
          <HeroActions serviceSlug={currentService.slug} serviceName={currentService.name} />
        </div>
      </div>
    </section>
  );
}
