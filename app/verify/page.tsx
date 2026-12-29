"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AuthCard, authFieldClass } from "@/components/AuthCard";
import { emailLinkParam } from "@/lib/emailLinkParams";

export default function VerifyPage() {
  const params = useSearchParams();
  const lead = emailLinkParam(params, "lead");
  const email = emailLinkParam(params, "email");
  const tokenFromUrl = emailLinkParam(params, "token");
  const [token, setToken] = useState(tokenFromUrl);
  const [message, setMessage] = useState(lead ? "Check your email for the verification link." : "");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const autoVerified = useRef(false);

  async function verify(nextToken: string) {
    setPending(true);
    setError("");
    const response = await fetch("/api/auth/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lead: lead ? Number(lead) : undefined, email, token: nextToken }),
    });
    const data = await response.json();
    setPending(false);
    if (!response.ok) {
      setError(data.errors?.token?.[0] ?? data.message ?? "Verification failed.");
      return;
    }
    setMessage(data.message ?? "Verified.");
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

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    await verify(token);
  }

  async function resend() {
    if (!lead) {
      return;
    }
    setPending(true);
    const response = await fetch("/api/auth/resend", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lead: Number(lead) }),
    });
    const data = await response.json();
    setPending(false);
    setMessage(data.message ?? "A new verification email has been sent.");
  }

  return (
    <AuthCard title="Verify your email" intro="We send a verification link before emailing the estimate or opening portal access.">
      <form onSubmit={onSubmit} className="grid gap-4">
        {!tokenFromUrl ? (
          <label className="text-sm font-semibold">
            Verification token
            <input className={authFieldClass} value={token} onChange={(e) => setToken(e.target.value)} />
          </label>
        ) : null}
        {message ? <p>{message}</p> : null}
        {error ? <p className="text-sm text-danger">{error}</p> : null}
        {!tokenFromUrl ? (
          <button type="submit" disabled={pending} className="inline-flex min-h-12 items-center justify-center rounded-xl bg-teal px-4 font-semibold text-white">
            {pending ? "Checking..." : "Verify"}
          </button>
        ) : null}
        {lead ? (
          <button type="button" onClick={resend} className="text-sm font-semibold text-teal underline">
            Resend verification email
          </button>
        ) : null}
        <Link href="/login" className="text-sm font-semibold text-teal underline">Go to login</Link>
      </form>
    </AuthCard>
  );
}
