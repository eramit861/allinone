import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Customer login",
  description: "Log in to view your Sevrion Services requests.",
  path: "/login",
  noIndex: true,
});

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}
