"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");

    const response = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = (await response.json()) as { message?: string; errors?: { email?: string[] } };

    setPending(false);

    if (!response.ok) {
      setError(data.errors?.email?.[0] ?? data.message ?? "Login failed.");
      return;
    }

    router.push("/admin");
    router.refresh();
  }

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-12">
      <h1 className="text-3xl font-bold">Office login</h1>
      <p className="mt-2 text-muted">Admin and supervisor access for Sevrion Services.</p>
      <form onSubmit={onSubmit} className="mt-8 grid gap-4 rounded-2xl border border-line bg-white p-6">
        <label className="grid gap-2 text-sm font-semibold">
          Email
          <input
            className="min-h-12 rounded-xl border border-line px-3 font-normal"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </label>
        <label className="grid gap-2 text-sm font-semibold">
          Password
          <input
            className="min-h-12 rounded-xl border border-line px-3 font-normal"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </label>
        {error ? <p className="text-sm text-danger">{error}</p> : null}
        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-12 items-center justify-center rounded-xl bg-teal px-4 font-semibold text-white"
        >
          {pending ? "Signing in..." : "Sign in"}
        </button>
      </form>
    </div>
  );
}
