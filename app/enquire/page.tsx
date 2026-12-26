import { EnquireWizard } from "@/components/EnquireWizard";
import { areaPhrase } from "@/data/site";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Request a detailed quote",
  description: `Answer a few questions about the job in ${areaPhrase()} and we will prepare an estimate.`,
  path: "/enquire",
  noIndex: true,
});

export default async function EnquirePage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="mx-auto max-w-xl px-4 py-12">
      <h1 className="text-4xl font-bold">Request a detailed quote</h1>
      <p className="mt-3 text-muted">
        Share the job details for services in {areaPhrase("or")}. We use your answers to prepare an
        estimate. The short contact form stays on the contact page.
      </p>
      <div className="mt-8 rounded-2xl border border-line bg-white p-5">
        <EnquireWizard defaultService={params.service ?? ""} />
      </div>
    </div>
  );
}
