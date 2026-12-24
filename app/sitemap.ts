import type { MetadataRoute } from "next";
import { siteConfig } from "@/data/site";
import { getPublishedServices } from "@/data/services";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/services", "/services/home-cleaning", "/contact", "/privacy-policy"];

  return [
    ...pages.map((path) => ({
      url: `${siteConfig.siteUrl}${path || "/"}`,
      lastModified: new Date(),
    })),
    ...getPublishedServices()
      .filter((service) => service.slug !== "home-cleaning")
      .map((service) => ({
        url: `${siteConfig.siteUrl}/services/${service.slug}`,
        lastModified: new Date(),
      })),
  ];
}
