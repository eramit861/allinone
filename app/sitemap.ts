import type { MetadataRoute } from "next";
import { siteConfig } from "@/data/site";
import { getPublishedServices } from "@/data/services";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/services", "/contact", "/privacy-policy"];

  return [
    ...pages.map((path) => ({
      url: `${siteConfig.siteUrl}${path || "/"}`,
      lastModified: new Date(),
    })),
    ...getPublishedServices().map((service) => ({
      url: `${siteConfig.siteUrl}/services/${service.slug}`,
      lastModified: new Date(),
    })),
  ];
}
