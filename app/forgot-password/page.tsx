"use client";

import { FormEvent, useState } from "react";
import { AuthCard, authFieldClass } from "@/components/AuthCard";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    const response = await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await response.json();
    setPending(false);
    setMessage(data.message ?? "If that email has a customer account, a reset link has been sent.");
  }

  return (
    <AuthCard title="Forgot password" intro="We will email a reset link. Passwords are never sent by email.">
      <form onSubmit={onSubmit} className="grid gap-4">
        <label className="text-sm font-semibold">
          Email
          <input className={authFieldClass} type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        {message ? <p>{message}</p> : null}
        <button type="submit" disabled={pending} className="inline-flex min-h-12 items-center justify-center rounded-xl bg-teal px-4 font-semibold text-white">
          {pending ? "Sending..." : "Send reset link"}
        </button>
      </form>
    </AuthCard>
  );
}
