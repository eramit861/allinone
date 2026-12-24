import Image from "next/image";
import Link from "next/link";
import { EnquiryForm } from "@/components/EnquiryForm";
import { FaqList } from "@/components/FaqList";
import { HeroActions } from "@/components/HeroActions";
import { JsonLd } from "@/components/JsonLd";
import { areaList, siteConfig } from "@/data/site";
import { galleryItems, getServiceHref, homeFaqs, services } from "@/data/services";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Home and office services in Mohali, Kharar and Chandigarh",
  description: `Book home cleaning, office cleaning, maid service, car cleaning, house shifting and catering in ${areaList()}. Enquire by WhatsApp, call or form.`,
  path: "/",
});

const steps = [
  { title: "Share requirement", text: "Tell us the service, area, home or office size, and preferred date." },
  { title: "Get quote", text: "We confirm the scope and send a quote before any work starts." },
  { title: "We do the work", text: "The team arrives on the agreed day and completes the listed tasks." },
  { title: "You check and pay", text: "You inspect the work, then pay as agreed in the quote." },
];

const reasons = [
  { title: "Clear scope", text: "You know what is included before the visit, including extras you asked for." },
  { title: "Local coverage", text: `Enquiries are taken from ${areaList()}.` },
  { title: "Easy contact", text: "WhatsApp, phone and the form all reach the same enquiry desk." },
  { title: "Check before you pay", text: "The last step is your inspection, not a surprise invoice." },
];

export default function HomePage() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: homeFaqs.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };

  return (
    <>
      <JsonLd data={faqSchema} />
      <section className="bg-white">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-10 md:grid-cols-2 md:py-16">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-teal">
              {areaList()}
            </p>
            <h1 className="mt-3 text-4xl font-bold leading-tight md:text-5xl">
              Home and office services in Mohali, Kharar and Chandigarh
            </h1>
            <p className="mt-4 text-lg text-muted">
              Cleaning, maid support, car cleaning, house shifting and catering for working
              families, offices, new residents and event hosts.
            </p>
            <HeroActions />
          </div>
          <figure>
            <Image
              src="/images/home-hero.webp"
              alt="Illustrative photo of a cleaner wiping a table in a bright Indian living room"
              width={1400}
              height={788}
              priority
              className="h-auto w-full rounded-3xl object-cover"
              sizes="(max-width: 768px) 100vw, 50vw"
            />
            <figcaption className="mt-2 text-sm text-muted">
              Illustrative image. Not a photo of our staff or a past job.
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="text-3xl font-bold">Services</h2>
        <p className="mt-2 max-w-2xl text-muted">
          Choose a service to read the details, or send an enquiry if that page is still being prepared.
        </p>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <article key={service.slug} className="overflow-hidden rounded-2xl border border-line bg-white">
              <Image
                src={service.cardImage}
                alt={service.cardImageAlt}
                width={800}
                height={600}
                className="h-48 w-full object-cover"
                sizes="(max-width: 768px) 100vw, 33vw"
              />
              <div className="p-5">
                <h3 className="text-xl font-semibold">{service.name}</h3>
                <p className="mt-2 text-muted">{service.cardBenefit}</p>
                <Link href={getServiceHref(service)} className="mt-4 inline-flex min-h-11 items-center font-semibold text-teal">
                  {service.published ? `View ${service.name}` : `Enquire about ${service.name}`}
                </Link>
              </div>
            </article>
          ))}
        </div>
        <p className="mt-4 text-sm text-muted">
          Photos are illustrative and are not pictures of our staff or past jobs.
        </p>
      </section>

      <section className="bg-sand">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <h2 className="text-3xl font-bold">How it works</h2>
          <ol className="mt-8 grid gap-4 md:grid-cols-4">
            {steps.map((step, index) => (
              <li key={step.title} className="rounded-2xl bg-white p-5">
                <p className="text-sm font-semibold text-teal">Step {index + 1}</p>
                <h3 className="mt-2 text-xl font-semibold">{step.title}</h3>
                <p className="mt-2 text-muted">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="text-3xl font-bold">Gallery</h2>
        <p className="mt-2 text-muted">
          Illustrative images of each kind of work. These are not photos of our staff or past jobs.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {galleryItems.map((item) => (
            <figure key={item.src} className="overflow-hidden rounded-2xl bg-white">
              <Image
                src={item.src}
                alt={item.alt}
                width={800}
                height={600}
                className="h-44 w-full object-cover"
                sizes="(max-width: 768px) 100vw, 25vw"
              />
              <figcaption className="px-3 py-3 text-sm font-semibold">{item.caption}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <h2 className="text-3xl font-bold">Why choose us</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {reasons.map((reason) => (
              <article key={reason.title} className="rounded-2xl border border-line p-5">
                <h3 className="text-xl font-semibold">{reason.title}</h3>
                <p className="mt-2 text-muted">{reason.text}</p>
              </article>
            ))}
          </div>
          <p className="mt-6 rounded-xl bg-sand px-4 py-3 text-sm">
            Placeholder: add verified reviews, ratings or experience only after you have real figures.
            None are shown here.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="text-3xl font-bold">Areas we serve</h2>
        <p className="mt-2 max-w-2xl text-muted">
          We take enquiries from Mohali, Kharar and Chandigarh. Share your sector or society so we
          can confirm access and timing.
        </p>
        <ul className="mt-6 grid gap-4 sm:grid-cols-3">
          {siteConfig.areas.map((area) => (
            <li key={area} className="rounded-2xl border border-line bg-white px-5 py-6 text-xl font-semibold">
              {area}
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-sand">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <h2 className="text-3xl font-bold">FAQs</h2>
          <div className="mt-6">
            <FaqList items={homeFaqs} />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14" id="enquiry">
        <div className="grid gap-8 rounded-3xl bg-white p-6 md:grid-cols-2 md:p-10">
          <div>
            <h2 className="text-3xl font-bold">Tell us what you need</h2>
            <p className="mt-3 text-muted">
              Send the form, or use WhatsApp and call if you prefer to talk first.
            </p>
          </div>
          <EnquiryForm />
        </div>
      </section>
    </>
  );
}
