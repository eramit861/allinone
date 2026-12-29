import { EnquiryForm } from "@/components/EnquiryForm";
import { TrackedLink } from "@/components/TrackedLink";
import { areaPhrase, siteConfig, telHref, whatsappHref } from "@/data/site";
import { getService } from "@/data/services";
import { enquireHref } from "@/lib/enquireHref";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Contact us",
  description:
    `Contact for home and office services in ${areaPhrase()}. Call, WhatsApp or send the enquiry form.`,
  path: "/contact",
});

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  const params = await searchParams;
  const selected = params.service ? getService(params.service) : undefined;

  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 lg:grid-cols-2">
      <div>
        <h1 className="text-4xl font-bold">Contact {siteConfig.brandName}</h1>
        <p className="mt-3 text-muted">
          Share your requirement for services in {areaPhrase("or")}.
        </p>
        <dl className="mt-8 space-y-4">
          <div>
            <dt className="font-semibold">Phone</dt>
            <dd>
              <TrackedLink href={telHref()} event="call_click" className="text-teal underline">
                {siteConfig.phoneDisplay}
              </TrackedLink>
            </dd>
          </div>
          <div>
            <dt className="font-semibold">WhatsApp</dt>
            <dd>
              <TrackedLink
                href={whatsappHref(selected?.name)}
                event="whatsapp_click"
                className="text-teal underline"
              >
                {siteConfig.whatsappDisplay}
              </TrackedLink>
            </dd>
          </div>
          <div>
            <dt className="font-semibold">Email</dt>
            <dd>
              <a href={`mailto:${siteConfig.email}`} className="text-teal underline">
                {siteConfig.email}
              </a>
            </dd>
          </div>
          <div>
            <dt className="font-semibold">Address and hours</dt>
            <dd>
              {siteConfig.address}
              <br />
              {siteConfig.hours}
              <br />
              {siteConfig.hoursClosed}
            </dd>
          </div>
        </dl>
      </div>
      <div className="rounded-2xl border border-line bg-white p-6">
        <h2 className="text-2xl font-semibold">Enquiry form</h2>
        <p className="mt-2 text-sm text-muted">
          Need a detailed estimate?{" "}
          <a className="font-semibold text-teal underline" href={enquireHref(selected?.slug)}>
            Answer the questionnaire
          </a>
          .
        </p>
        <div className="mt-4">
          <EnquiryForm defaultService={selected?.slug ?? ""} />
        </div>
      </div>
    </div>
  );
}
