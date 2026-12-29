import { EnquireWizard } from "@/components/EnquireWizard";
import { areaPhrase } from "@/data/site";
import { getService } from "@/data/services";

export function EnquireScreen({ serviceSlug = "" }: { serviceSlug?: string }) {
  const service = serviceSlug ? getService(serviceSlug) : undefined;

  return (
    <div className="mx-auto max-w-xl px-4 py-12">
      <h1 className="text-4xl font-bold">
        {service ? `${service.name} quote` : "Request a detailed quote"}
      </h1>
      <p className="mt-3 text-muted">
        {service
          ? `Answer a few questions about ${service.name.toLowerCase()} in ${areaPhrase("or")}. We use your answers to prepare an estimate.`
          : `Share the job details for services in ${areaPhrase("or")}. We use your answers to prepare an estimate.`}{" "}
        The short contact form stays on the contact page.
      </p>
      <div className="mt-8 rounded-2xl border border-line bg-white p-5">
        <EnquireWizard defaultService={service?.slug ?? ""} />
      </div>
    </div>
  );
}
