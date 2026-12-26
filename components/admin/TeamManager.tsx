"use client";

import { FormEvent, useState } from "react";

type UserRow = {
  id: number;
  name: string;
  email: string;
  mobile?: string | null;
  role: string;
  is_active: boolean;
};

export function TeamManager({ role, initialUsers }: { role: string; initialUsers: UserRow[] }) {
  const [users, setUsers] = useState(initialUsers);
  const [message, setMessage] = useState("");
  const [form, setForm] = useState({
    name: "",
    email: "",
    mobile: "",
    role: role === "admin" ? "supervisor" : "staff",
    password: "",
  });

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setMessage("");
    const response = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, mobile: form.mobile || null }),
    });
    const data = await response.json();

    if (!response.ok) {
      setMessage(data.message ?? "The user could not be added.");
      return;
    }

    setUsers((current) => [...current, data.user]);
    setForm({ ...form, name: "", email: "", mobile: "", password: "" });
    setMessage("Team member added.");
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-3xl font-bold">Team</h1>
      <p className="mt-2 text-muted">
        Admin can add supervisors and staff. Supervisors can add staff.
      </p>

      <form onSubmit={onSubmit} className="mt-8 grid gap-4 rounded-2xl border border-line bg-white p-6 md:grid-cols-2">
        <label className="grid gap-2 text-sm font-semibold">
          Name
          <input className="min-h-12 rounded-xl border border-line px-3 font-normal" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
        </label>
        <label className="grid gap-2 text-sm font-semibold">
          Email
          <input className="min-h-12 rounded-xl border border-line px-3 font-normal" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required />
        </label>
        <label className="grid gap-2 text-sm font-semibold">
          Mobile
          <input className="min-h-12 rounded-xl border border-line px-3 font-normal" value={form.mobile} onChange={(event) => setForm({ ...form, mobile: event.target.value })} />
        </label>
        <label className="grid gap-2 text-sm font-semibold">
          Role
          <select className="min-h-12 rounded-xl border border-line px-3 font-normal" value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })}>
            {role === "admin" ? <option value="supervisor">Supervisor</option> : null}
            <option value="staff">Staff</option>
          </select>
        </label>
        <label className="grid gap-2 text-sm font-semibold md:col-span-2">
          Temporary password
          <input className="min-h-12 rounded-xl border border-line px-3 font-normal" type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} required minLength={8} />
        </label>
        <button type="submit" className="inline-flex min-h-12 items-center justify-center rounded-xl bg-teal px-4 font-semibold text-white md:col-span-2">
          Add team member
        </button>
        {message ? <p className="md:col-span-2 font-semibold text-teal">{message}</p> : null}
      </form>

      <ul className="mt-8 grid gap-3">
        {users.map((user) => (
          <li key={user.id} className="rounded-2xl border border-line bg-white px-4 py-3">
            <p className="font-semibold">{user.name}</p>
            <p className="text-sm text-muted">
              {user.email} · {user.role}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
