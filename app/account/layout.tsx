import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Your requests",
  description: "View your Sevrion Services requests.",
  path: "/account",
  noIndex: true,
});

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return children;
}
