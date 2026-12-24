import Image from "next/image";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { siteConfig } from "@/data/site";
import { getServiceHref, services } from "@/data/services";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Services in Mohali, Kharar and Chandigarh",
  description:
    "Office cleaning, home cleaning, maid service, full-time maid, car cleaning, house shifting and catering in Mohali, Kharar and Chandigarh.",
  path: "/services",
});

export default function ServicesPage() {
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.siteUrl },
      { "@type": "ListItem", position: 2, name: "Services", item: `${siteConfig.siteUrl}/services` },
    ],
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <JsonLd data={breadcrumb} />
      <h1 className="text-4xl font-bold">Services in Mohali, Kharar and Chandigarh</h1>
      <p className="mt-3 max-w-2xl text-muted">
        Home cleaning is ready to read in full. Other service pages will be added after this first
        review. You can still enquire about every service.
      </p>
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((service) => (
          <article key={service.slug} className="overflow-hidden rounded-2xl border border-line bg-white">
            <Image
              src={service.cardImage}
              alt={service.cardImageAlt}
              width={800}
              height={600}
              className="h-44 w-full object-cover"
              sizes="(max-width: 768px) 100vw, 33vw"
            />
            <div className="p-5">
              <h2 className="text-xl font-semibold">{service.name}</h2>
              <p className="mt-2 text-muted">{service.cardBenefit}</p>
              <Link href={getServiceHref(service)} className="mt-4 inline-flex min-h-11 items-center font-semibold text-teal">
                {service.published ? `View ${service.name}` : `Enquire about ${service.name}`}
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
