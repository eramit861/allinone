import { siteConfig } from "@/data/site";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Privacy policy",
  description: `How ${siteConfig.brandName} uses enquiry details sent through the website, phone or WhatsApp.`,
  path: "/privacy-policy",
});

export default function PrivacyPolicyPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-4xl font-bold">Privacy policy</h1>
      <p className="mt-4 text-muted">Last updated: 24 December 2026</p>
      <div className="mt-8 space-y-6 leading-7 text-muted">
        <p>
          This policy explains how {siteConfig.brandName} handles personal information collected
          through this website. Replace the bracketed business details before publishing.
        </p>
        <section>
          <h2 className="text-2xl font-bold text-ink">Information we collect</h2>
          <p className="mt-3">
            When you send an enquiry, we collect your name, mobile number, service, area, preferred
            date, optional message, and your consent to be contacted. If you call or WhatsApp us, we
            receive the details you choose to share.
          </p>
        </section>
        <section>
          <h2 className="text-2xl font-bold text-ink">How we use it</h2>
          <p className="mt-3">
            We use enquiry details to reply, prepare a quote, and schedule the work you asked about.
            We do not sell this information.
          </p>
        </section>
        <section>
          <h2 className="text-2xl font-bold text-ink">Email delivery</h2>
          <p className="mt-3">
            Form submissions are sent to our business email at {siteConfig.email} through Hostinger
            Email. Hostinger processes the message so it can reach us.
          </p>
        </section>
        <section>
          <h2 className="text-2xl font-bold text-ink">Analytics</h2>
          <p className="mt-3">
            If Google Analytics is enabled, it records page visits and events such as form
            submissions, WhatsApp clicks and call clicks. These events help us see which contact
            methods people use.
          </p>
        </section>
        <section>
          <h2 className="text-2xl font-bold text-ink">How long we keep it</h2>
          <p className="mt-3">
            We keep enquiry records only as long as needed to respond and to keep ordinary business
            accounts. Placeholder: add your actual retention period.
          </p>
        </section>
        <section>
          <h2 className="text-2xl font-bold text-ink">Contact</h2>
          <p className="mt-3">
            For privacy questions, email{" "}
            <a href={`mailto:${siteConfig.email}`} className="font-semibold text-teal underline">
              {siteConfig.email}
            </a>{" "}
            or call {siteConfig.phoneDisplay}.
            Address: {siteConfig.address}.
          </p>
        </section>
      </div>
    </article>
  );
}
