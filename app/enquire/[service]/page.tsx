import { notFound } from "next/navigation";
import { EnquireScreen } from "@/components/EnquireScreen";
import { areaPhrase } from "@/data/site";
import { getPublishedServices, getService } from "@/data/services";
import { pageMetadata } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return getPublishedServices().map((service) => ({ service: service.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ service: string }>;
}) {
  const { service: slug } = await params;
  const service = getService(slug);

  if (!service?.published) {
    return {};
  }

  return pageMetadata({
    title: `${service.name} quote`,
    description: `Answer a few questions about ${service.name.toLowerCase()} in ${areaPhrase()} and we will prepare an estimate.`,
    path: `/enquire/${service.slug}`,
    noIndex: true,
  });
}

export default async function EnquireServicePage({
  params,
}: {
  params: Promise<{ service: string }>;
}) {
  const { service: slug } = await params;
  const service = getService(slug);

  if (!service?.published) {
    notFound();
  }

  return <EnquireScreen serviceSlug={service.slug} />;
}
