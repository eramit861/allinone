import { redirect } from "next/navigation";
import { EnquireScreen } from "@/components/EnquireScreen";
import { areaPhrase } from "@/data/site";
import { getService } from "@/data/services";
import { enquireHref } from "@/lib/enquireHref";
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
  const service = params.service ? getService(params.service) : undefined;

  if (params.service && service) {
    redirect(enquireHref(service.slug));
  }

  return <EnquireScreen />;
}
