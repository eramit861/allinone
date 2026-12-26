import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Create an account",
  description: "Create a Sevrion Services customer account.",
  path: "/register",
  noIndex: true,
});

export default function RegisterLayout({ children }: { children: React.ReactNode }) {
  return children;
}
