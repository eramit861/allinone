import Link from "next/link";
import { redirect } from "next/navigation";
import { customerFetch } from "@/lib/customerApi";

export default async function AccountPage() {
  const me = await customerFetch("/auth/me");
  if (!me.ok) {
    redirect("/login");
  }

  const session = (await me.json()) as { user: { name: string; role: string } };
  if (session.user.role !== "customer") {
    redirect("/login");
  }

  const response = await customerFetch("/me/leads");
  const data = await response.json();

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 pb-28 md:pb-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">Your requests</h1>
          <p className="mt-2 text-muted">Hello {session.user.name}.</p>
        </div>
        <form action="/api/auth/logout" method="post">
          <button className="inline-flex min-h-11 items-center font-semibold text-teal" type="submit">
            Log out
          </button>
        </form>
      </div>
      <ul className="mt-8 space-y-3">
        {(data.leads ?? []).map(
          (lead: { id: number; status: string; service?: { name: string }; area: string }) => (
            <li key={lead.id} className="rounded-2xl border border-line bg-white p-4">
              <Link href={`/account/requests/${lead.id}`} className="font-semibold text-teal">
                {lead.service?.name ?? "Request"} #{lead.id}
              </Link>
              <p className="text-sm text-muted">
                {lead.area} · {lead.status}
              </p>
            </li>
          ),
        )}
      </ul>
    </div>
  );
}
