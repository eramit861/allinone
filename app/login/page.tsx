"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthCard, authFieldClass } from "@/components/AuthCard";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await response.json();
    setPending(false);
    if (!response.ok) {
      setError(data.errors?.email?.[0] ?? data.message ?? "Login failed.");
      return;
    }
    router.push("/account");
    router.refresh();
  }

  return (
    <AuthCard title="Customer login" intro="View your requests and estimates.">
      <form onSubmit={onSubmit} className="grid gap-4">
        <label className="text-sm font-semibold">
          Email
          <input className={authFieldClass} type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label className="text-sm font-semibold">
          Password
          <input className={authFieldClass} type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>
        {error ? <p className="text-sm text-danger">{error}</p> : null}
        <button type="submit" disabled={pending} className="inline-flex min-h-12 items-center justify-center rounded-xl bg-teal px-4 font-semibold text-white">
          {pending ? "Signing in..." : "Sign in"}
        </button>
        <p className="text-sm">
          <Link href="/forgot-password" className="font-semibold text-teal underline">Forgot password</Link>
          {" · "}
          <Link href="/register" className="font-semibold text-teal underline">Create an account</Link>
        </p>
      </form>
    </AuthCard>
  );
}
