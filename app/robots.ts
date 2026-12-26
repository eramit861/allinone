import type { MetadataRoute } from "next";
import { siteConfig } from "@/data/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/thank-you",
        "/api/",
        "/admin",
        "/enquire",
        "/login",
        "/register",
        "/verify",
        "/set-password",
        "/forgot-password",
        "/account",
      ],
    },
    sitemap: `${siteConfig.siteUrl}/sitemap.xml`,
  };
}
