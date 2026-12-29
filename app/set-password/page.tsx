"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AuthCard, authFieldClass } from "@/components/AuthCard";
import { emailLinkParam } from "@/lib/emailLinkParams";

export default function SetPasswordPage() {
  const params = useSearchParams();
  const [email, setEmail] = useState(emailLinkParam(params, "email"));
  const [token] = useState(emailLinkParam(params, "token"));
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    const response = await fetch("/api/auth/set-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email,
        token,
        password,
        password_confirmation: confirm,
      }),
    });
    const data = await response.json();
    setPending(false);
    if (!response.ok) {
      const first = data.errors ? Object.values(data.errors)[0] : null;
      setError((Array.isArray(first) ? first[0] : data.message) ?? "The password could not be saved.");
      return;
    }
    setDone(data.message ?? "Password saved.");
  }

  return (
    <AuthCard title="Set your password" intro="We never send passwords by email. Use the link from your inbox.">
      {done ? (
        <p>
          {done} <Link href="/login" className="font-semibold text-teal underline">Log in</Link>
        </p>
      ) : (
        <form onSubmit={onSubmit} className="grid gap-4">
          <label className="text-sm font-semibold">
            Email
            <input className={authFieldClass} type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <label className="text-sm font-semibold">
            New password
            <input className={authFieldClass} type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </label>
          <label className="text-sm font-semibold">
            Confirm password
            <input className={authFieldClass} type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
          </label>
          {error ? <p className="text-sm text-danger">{error}</p> : null}
          <button type="submit" disabled={pending} className="inline-flex min-h-12 items-center justify-center rounded-xl bg-teal px-4 font-semibold text-white">
            {pending ? "Saving..." : "Save password"}
          </button>
        </form>
      )}
    </AuthCard>
  );
}
