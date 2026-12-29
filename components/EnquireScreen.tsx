import { EnquireWizard } from "@/components/EnquireWizard";
import { areaPhrase } from "@/data/site";
import { getService } from "@/data/services";

export function EnquireScreen({ serviceSlug = "" }: { serviceSlug?: string }) {
  const service = serviceSlug ? getService(serviceSlug) : undefined;

  return (
    <div className="enquire-page">
      <h1>{service ? `${service.name} quote` : "Request a detailed quote"}</h1>
      <p className="enquire-intro">
        {service
          ? `Tap through a few questions about ${service.name.toLowerCase()} in ${areaPhrase("or")}. Most people finish in about 2 minutes.`
          : `Choose a service in ${areaPhrase("or")} and tap through the questions.`}
      </p>
      <EnquireWizard defaultService={service?.slug ?? ""} />
    </div>
  );
}
