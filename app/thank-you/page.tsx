import Link from "next/link";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Enquiry sent",
  description: "Your enquiry has been sent.",
  path: "/thank-you",
  noIndex: true,
});

export default function ThankYouPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-16">
      <h1 className="text-4xl font-bold">Enquiry sent</h1>
      <p className="mt-4 text-lg text-muted">
        Thank you. We have received your details and will reply using the mobile number you shared.
      </p>
      <Link href="/" className="mt-8 inline-flex min-h-12 items-center font-semibold text-teal">
        Back to home
      </Link>
    </div>
  );
}
