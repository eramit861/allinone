"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { AuthCard, authFieldClass } from "@/components/AuthCard";

export default function RegisterPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    mobile: "",
    password: "",
    consent: false,
  });
  const [error, setError] = useState("");
  const [done, setDone] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, mobile: form.mobile.replace(/\D/g, "").slice(-10) }),
    });
    const data = await response.json();
    setPending(false);
    if (!response.ok) {
      const first = data.errors ? Object.values(data.errors)[0] : null;
      setError((Array.isArray(first) ? first[0] : data.message) ?? "The account could not be created.");
      return;
    }
    setDone(data.message ?? "Check your email to verify this account.");
  }

  return (
    <AuthCard title="Create an account" intro="Register first, or send a request as a guest from the questionnaire.">
      {done ? (
        <p>{done}</p>
      ) : (
        <form onSubmit={onSubmit} className="grid gap-4">
          <label className="text-sm font-semibold">
            Name
            <input className={authFieldClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </label>
          <label className="text-sm font-semibold">
            Email
            <input className={authFieldClass} type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          </label>
          <label className="text-sm font-semibold">
            Mobile
            <input className={authFieldClass} type="tel" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} required />
          </label>
          <label className="text-sm font-semibold">
            Password
            <input className={authFieldClass} type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
          </label>
          <label className="flex items-start gap-3 text-sm">
            <input className="mt-1 h-5 w-5" type="checkbox" checked={form.consent} onChange={(e) => setForm({ ...form, consent: e.target.checked })} required />
            I agree that Sevrion Services may contact me about this account.
          </label>
          {error ? <p className="text-sm text-danger">{error}</p> : null}
          <button type="submit" disabled={pending} className="inline-flex min-h-12 items-center justify-center rounded-xl bg-teal px-4 font-semibold text-white">
            {pending ? "Creating..." : "Create account"}
          </button>
          <Link href="/login" className="text-sm font-semibold text-teal underline">Already have an account?</Link>
        </form>
      )}
    </AuthCard>
  );
}
