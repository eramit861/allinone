import { redirect } from "next/navigation";
import { AdminNav } from "@/components/admin/AdminNav";
import { laravelFetch } from "@/lib/adminApi";

export default async function AdminLeadsPage() {
  const me = await laravelFetch("/auth/me");
  if (!me.ok) {
    redirect("/admin/login");
  }

  const session = (await me.json()) as { user: { role: string } };
  const response = await laravelFetch("/admin/leads");
  const data = await response.json();

  return (
    <>
      <AdminNav role={session.user.role} />
      <div className="mx-auto max-w-5xl px-4 py-8">
        <h1 className="text-3xl font-bold">Leads</h1>
        <div className="mt-6 overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="min-w-full text-left text-sm">
            <thead>
              <tr className="border-b border-line">
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Service</th>
                <th className="px-4 py-3">Area</th>
                <th className="px-4 py-3">Society</th>
                <th className="px-4 py-3">Mobile</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {(data.leads ?? []).map(
                (lead: {
                  id: number;
                  name: string;
                  mobile: string;
                  area: string;
                  status: string;
                  society?: { name: string; sector_or_area?: string | null } | null;
                  flat_number?: string | null;
                  floor?: string | null;
                  tower?: string | null;
                  unlisted_sector?: string | null;
                  service: { name: string };
                }) => (
                  <tr key={lead.id} className="border-b border-line">
                    <td className="px-4 py-3">{lead.name}</td>
                    <td className="px-4 py-3">{lead.service?.name}</td>
                    <td className="px-4 py-3">{lead.area}</td>
                    <td className="px-4 py-3">
                      {[
                        lead.flat_number ? `Flat ${lead.flat_number}` : "",
                        lead.floor ? `Floor ${lead.floor}` : "",
                        lead.tower ? `Tower ${lead.tower}` : "",
                        lead.society?.name ?? "",
                        lead.unlisted_sector || lead.society?.sector_or_area || "",
                        lead.area,
                      ]
                        .filter(Boolean)
                        .join(", ") || "—"}
                    </td>
                    <td className="px-4 py-3">{lead.mobile}</td>
                    <td className="px-4 py-3 capitalize">{lead.status}</td>
                  </tr>
                ),
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
