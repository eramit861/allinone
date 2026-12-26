import { Suspense } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Set your password",
  description: "Set a password for your Sevrion Services account.",
  path: "/set-password",
  noIndex: true,
});

export default function SetPasswordLayout({ children }: { children: React.ReactNode }) {
  return <Suspense>{children}</Suspense>;
}
