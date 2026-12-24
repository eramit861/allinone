import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EnquiryForm } from "@/components/EnquiryForm";
import { FaqList } from "@/components/FaqList";
import { HeroActions } from "@/components/HeroActions";
import { JsonLd } from "@/components/JsonLd";
import { TrackedLink } from "@/components/TrackedLink";
import { siteConfig, whatsappHref } from "@/data/site";
import { getRelatedServices, getService, getServiceHref } from "@/data/services";
import { pageMetadata } from "@/lib/seo";

const service = getService("home-cleaning");

export const metadata = pageMetadata({
  title: "Home cleaning services in Mohali",
  description:
    "Home cleaning services in Mohali, Kharar and Chandigarh for flats and houses. Share rooms, date and area to get a quote.",
  path: "/services/home-cleaning",
  image: "/images/home-cleaning-hero.webp",
});

export default function HomeCleaningPage() {
  if (!service) {
    notFound();
  }

  const related = getRelatedServices(service);
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.siteUrl },
      {
        "@type": "ListItem",
        position: 2,
        name: "Services",
        item: `${siteConfig.siteUrl}/services`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: service.name,
        item: `${siteConfig.siteUrl}/services/${service.slug}`,
      },
    ],
  };
  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.h1,
    description: service.metaDescription,
    provider: { "@type": "LocalBusiness", name: siteConfig.brandName },
    areaServed: siteConfig.areas,
    serviceType: service.name,
  };
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: service.faqs.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };

  return (
    <>
      <JsonLd data={[breadcrumb, serviceSchema, faqSchema]} />
      <section className="relative isolate min-h-[22rem] bg-ink text-white">
        <Image
          src={service.heroImage}
          alt={service.heroImageAlt}
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-ink/55" />
        <div className="relative mx-auto flex min-h-[22rem] max-w-6xl flex-col justify-end px-4 py-10">
          <p className="text-sm">
            <Link href="/" className="underline">
              Home
            </Link>{" "}
            /{" "}
            <Link href="/services" className="underline">
              Services
            </Link>{" "}
            / {service.name}
          </p>
          <h1 className="mt-3 max-w-3xl text-4xl font-bold md:text-5xl">{service.h1}</h1>
          <HeroActions serviceName={service.name} />
        </div>
      </section>
      <p className="mx-auto max-w-6xl px-4 pt-3 text-sm text-muted">
        Illustrative image. Not a photo of our staff or a past job.
      </p>

      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-10 lg:grid lg:grid-cols-[minmax(0,1fr)_22rem]">
        <p className="order-1 text-lg text-muted lg:hidden">{service.intro}</p>
        <aside className="order-2 lg:sticky lg:top-24 lg:col-start-2 lg:row-start-1 lg:self-start">
          <div className="rounded-2xl border border-line bg-white p-5">
            <h2 className="text-xl font-semibold">Service highlights</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-muted">
              {service.highlights.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <h2 className="mt-6 text-xl font-semibold">Contact us</h2>
            <div className="mt-4">
              <EnquiryForm defaultService={service.slug} compact />
            </div>
            <TrackedLink
              href={whatsappHref(service.name)}
              event="whatsapp_click"
              service={service.name}
              className="mt-4 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-whatsapp font-semibold text-white"
            >
              WhatsApp about {service.name}
            </TrackedLink>
          </div>
        </aside>
        <div className="order-3 lg:col-start-1 lg:row-start-1">
          <article className="prose-service space-y-8">
            <p className="hidden text-lg text-muted lg:block">{service.intro}</p>
            {service.sections.map((section) => (
              <section key={section.heading}>
                <h2 className="text-2xl font-bold">{section.heading}</h2>
                {section.paragraphs?.map((paragraph) => (
                  <p key={paragraph} className="mt-3 leading-7 text-muted">
                    {paragraph}
                  </p>
                ))}
                {section.bullets ? (
                  <ul className="mt-3 list-disc space-y-2 pl-5 text-muted">
                    {section.bullets.map((bullet) => (
                      <li key={bullet}>{bullet}</li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ))}
          </article>

          <section className="mt-12">
            <h2 className="text-2xl font-bold">Related services</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-3">
              {related.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={getServiceHref(item)}
                    className="block rounded-xl border border-line bg-white px-4 py-4 font-semibold text-teal"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      <section className="bg-sand">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <h2 className="text-3xl font-bold">Home cleaning FAQs</h2>
          <div className="mt-6">
            <FaqList items={service.faqs} />
          </div>
        </div>
      </section>
    </>
  );
}
