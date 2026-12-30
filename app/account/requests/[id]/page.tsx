import Link from "next/link";
import { redirect } from "next/navigation";
import { customerFetch } from "@/lib/customerApi";

export default async function AccountRequestPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const me = await customerFetch("/auth/me");
  if (!me.ok) {
    redirect("/login");
  }

  const { id } = await params;
  const response = await customerFetch(`/me/leads/${id}`);
  if (!response.ok) {
    redirect("/account");
  }

  const data = await response.json();
  const lead = data.lead;
  const estimate = lead.estimate;

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 pb-28 md:pb-12">
      <Link href="/account" className="font-semibold text-teal underline">
        Back to requests
      </Link>
      <h1 className="mt-4 text-3xl font-bold">
        {lead.service?.name} #{lead.id}
      </h1>
      <p className="mt-2 capitalize text-muted">{lead.status}</p>
      {lead.flat_number || lead.floor || lead.society?.name || lead.unlisted_sector || lead.area ? (
        <p className="mt-3 text-muted">
          {[
            lead.flat_number ? `${lead.address_kind === "independent_house" ? "House" : "Flat"} ${lead.flat_number}` : "",
            lead.floor ? `Floor ${lead.floor}` : "",
            lead.tower ? `Tower ${lead.tower}` : "",
            lead.society?.name ?? "",
            lead.unlisted_sector || lead.society?.sector_or_area || "",
            lead.area ?? "",
          ]
            .filter(Boolean)
            .join(", ")}
        </p>
      ) : null}
      {estimate ? (
        <div className="mt-6 space-y-3 rounded-2xl border border-line bg-white p-5">
          <p>
            Time range: {Math.round(Number(estimate.minutes_min))} to {Math.round(Number(estimate.minutes_max))} minutes.
          </p>
          {estimate.prices_visible ? (
            <p className="font-semibold">Approved rates are available for this estimate.</p>
          ) : (
            <p className="font-semibold">Final quote after confirmation. Rates are not shown yet.</p>
          )}
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {(estimate.lines ?? []).map((line: { name: string; quantity: number; unit: string }) => (
              <li key={line.name}>
                {line.name}: {line.quantity} {line.unit}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
