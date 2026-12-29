"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AuthCard } from "@/components/AuthCard";
import { emailLinkParam } from "@/lib/emailLinkParams";

export default function VerifyPage() {
  const params = useSearchParams();
  const lead = emailLinkParam(params, "lead");
  const email = emailLinkParam(params, "email");
  const tokenFromUrl = emailLinkParam(params, "token");
  const [verified, setVerified] = useState(false);
  const [needsPassword, setNeedsPassword] = useState(false);
  const [message, setMessage] = useState(
    email
      ? `A verification link has been sent to ${email}. Open that email and click the link to verify.`
      : "A verification link has been sent to your email. Open that email and click the link to verify.",
  );
  const [error, setError] = useState("");
  const [pending, setPending] = useState(Boolean(tokenFromUrl));
  const autoVerified = useRef(false);

  async function verify(nextToken: string) {
    setPending(true);
    setError("");
    const response = await fetch("/api/auth/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lead: lead ? Number(lead) : undefined, email, token: nextToken }),
    });
    const data = await response.json().catch(() => ({}));
    setPending(false);
    if (!response.ok) {
      setError(data.errors?.token?.[0] ?? data.message ?? "This verification link is invalid or has expired.");
      return;
    }
    setVerified(true);
    setNeedsPassword(Boolean(data.needs_password));
    setMessage(data.message ?? "Your email is verified.");
  }

  useEffect(() => {
    if (!tokenFromUrl || autoVerified.current) {
      return;
    }
    autoVerified.current = true;
    void verify(tokenFromUrl);
    // The first load should use the token from the email link.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tokenFromUrl]);

  async function resend() {
    if (!lead) {
      return;
    }
    setPending(true);
    setError("");
    const response = await fetch("/api/auth/resend", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lead: Number(lead) }),
    });
    const data = await response.json();
    setPending(false);
    if (!response.ok) {
      setError(data.message ?? "The verification email could not be sent.");
      return;
    }
    setMessage(data.message ?? "A new verification link has been sent to your email.");
  }

  return (
    <AuthCard
      title={verified ? "Email verified" : "Verify your email"}
      intro={
        verified
          ? "Your email address is confirmed."
          : "We send a verification link before emailing the estimate or opening portal access."
      }
    >
      <div className="grid gap-4">
        {pending && tokenFromUrl && !verified ? <p>Verifying your email...</p> : null}
        {message && !(pending && tokenFromUrl && !verified) ? <p>{message}</p> : null}
        {verified && needsPassword ? (
          <p>Check your email for a link to set your password. After you save it, you will be signed in.</p>
        ) : null}
        {error ? <p className="text-sm text-danger">{error}</p> : null}
        {!verified && lead ? (
          <button type="button" onClick={resend} disabled={pending} className="text-sm font-semibold text-teal underline">
            Resend verification email
          </button>
        ) : null}
        {verified && !needsPassword ? (
          <Link href="/login" className="text-sm font-semibold text-teal underline">
            Go to login
          </Link>
        ) : null}
        {!verified ? (
          <Link href="/login" className="text-sm font-semibold text-teal underline">
            Already verified? Log in
          </Link>
        ) : null}
      </div>
    </AuthCard>
  );
}
