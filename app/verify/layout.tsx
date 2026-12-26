import { Suspense } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Verify your email",
  description: "Verify your Sevrion Services email.",
  path: "/verify",
  noIndex: true,
});

export default function VerifyLayout({ children }: { children: React.ReactNode }) {
  return <Suspense>{children}</Suspense>;
}
