"use client";

import { FormEvent, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthCard, authFieldClass } from "@/components/AuthCard";
import { PasswordField } from "@/components/PasswordField";
import { emailLinkParam } from "@/lib/emailLinkParams";

export default function SetPasswordPage() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState(emailLinkParam(params, "email"));
  const [token] = useState(emailLinkParam(params, "token"));
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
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
    if (!response.ok) {
      setPending(false);
      const first = data.errors ? Object.values(data.errors)[0] : null;
      setError((Array.isArray(first) ? first[0] : data.message) ?? "The password could not be saved.");
      return;
    }
    router.push("/account");
    router.refresh();
  }

  return (
    <AuthCard title="Set your password" intro="Choose a password for your account. You will be signed in after you save it.">
      <form onSubmit={onSubmit} className="grid gap-4">
        <label className="text-sm font-semibold">
          Email
          <input className={authFieldClass} type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <PasswordField label="New password" value={password} onChange={setPassword} autoComplete="new-password" />
        <PasswordField label="Confirm password" value={confirm} onChange={setConfirm} autoComplete="new-password" />
        {error ? <p className="text-sm text-danger">{error}</p> : null}
        <button type="submit" disabled={pending} className="inline-flex min-h-12 items-center justify-center rounded-xl bg-teal px-4 font-semibold text-white">
          {pending ? "Saving..." : "Save password"}
        </button>
      </form>
    </AuthCard>
  );
}
