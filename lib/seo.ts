import type { Metadata } from "next";
import { areaPhrase, siteConfig } from "@/data/site";

type PageSeo = {
  title: string;
  description: string;
  path: string;
  image?: string;
  noIndex?: boolean;
};

export function pageMetadata({
  title,
  description,
  path,
  image = "/images/og-home.webp",
  noIndex = false,
}: PageSeo): Metadata {
  const url = `${siteConfig.siteUrl}${path}`;
  const fullTitle = title.includes(siteConfig.brandName)
    ? title
    : `${title} | ${siteConfig.brandName}`;

  return {
    title: { absolute: fullTitle },
    description,
    alternates: { canonical: url },
    robots: noIndex ? { index: false, follow: false } : { index: true, follow: true },
    openGraph: {
      title,
      description,
      url,
      siteName: siteConfig.brandName,
      locale: "en_IN",
      type: "website",
      images: [{ url: image, width: 1200, height: 630, alt: `${siteConfig.brandName} in ${areaPhrase()}` }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image === "/images/og-home.webp" ? "/images/twitter-card.webp" : image],
    },
  };
}
