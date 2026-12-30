"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

export function AdminNav({ role }: { role: string }) {
  const router = useRouter();

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="border-b border-line bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4">
        <div>
          <p className="text-sm text-muted">Sevrion admin</p>
          <p className="font-semibold capitalize">{role}</p>
        </div>
        <nav className="flex flex-wrap gap-3">
          {role === "admin" ? (
            <Link href="/admin" className="inline-flex min-h-11 items-center font-semibold text-teal">
              Catalogue
            </Link>
          ) : null}
          {role === "admin" ? (
            <Link href="/admin/questionnaires" className="inline-flex min-h-11 items-center font-semibold text-teal">
              Questionnaires
            </Link>
          ) : null}
          <Link href="/admin/leads" className="inline-flex min-h-11 items-center font-semibold text-teal">
            Leads
          </Link>
          <Link href="/admin/societies" className="inline-flex min-h-11 items-center font-semibold text-teal">
            Societies
          </Link>
          <Link href="/admin/users" className="inline-flex min-h-11 items-center font-semibold text-teal">
            Team
          </Link>
          <button type="button" onClick={logout} className="inline-flex min-h-11 items-center font-semibold">
            Log out
          </button>
        </nav>
      </div>
    </div>
  );
}
