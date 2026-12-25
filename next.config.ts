import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    root: path.join(__dirname),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    formats: ["image/avif", "image/webp"],
  },
  serverExternalPackages: ["nodemailer"],
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.sevrionservices.com" }],
        destination: "https://sevrionservices.com/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
