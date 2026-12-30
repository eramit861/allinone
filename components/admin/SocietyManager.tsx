"use client";

import { FormEvent, useMemo, useState } from "react";

type ServiceOption = { id: number; name: string; slug: string };
type SocietyRow = {
  id: number;
  name: string;
  aliases: string[];
  sector_or_area: string | null;
  city: string;
  pincode: string | null;
  latitude: number | null;
  longitude: number | null;
  source: string | null;
  verified: boolean;
  status: string;
  active: boolean;
  leads_count: number;
  served_service_ids: number[];
};
type DemandRow = {
  society_id: number;
  society: string;
  city: string;
  sector_or_area: string | null;
  service: string;
  enquiry_count: number;
  flat_count: number;
};

const emptyForm = {
  name: "",
  aliases: "",
  sector_or_area: "",
  city: "Mohali",
  pincode: "",
  source: "admin",
  served_service_ids: [] as number[],
};

export function SocietyManager({
  initialSocieties,
  services,
  cities,
  initialDemand,
}: {
  initialSocieties: SocietyRow[];
  services: ServiceOption[];
  cities: string[];
  initialDemand: DemandRow[];
}) {
  const [societies, setSocieties] = useState(initialSocieties);
  const [demand] = useState(initialDemand);
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("");
  const [message, setMessage] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [mergeInto, setMergeInto] = useState<Record<number, string>>({});

  const visible = useMemo(() => {
    return societies.filter((society) => {
      const haystack = `${society.name} ${society.sector_or_area ?? ""} ${society.city}`.toLowerCase();
      return (!city || society.city === city) && (!query || haystack.includes(query.toLowerCase()));
    });
  }, [societies, city, query]);

  async function refresh() {
    const response = await fetch("/api/admin/societies");
    const data = await response.json();
    setSocieties(data.societies ?? []);
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setMessage("");
    const payload = {
      ...form,
      aliases: form.aliases.split("|").map((item) => item.trim()).filter(Boolean),
      pincode: form.pincode || null,
    };
    const response = await fetch(editingId ? `/api/admin/societies/${editingId}` : "/api/admin/societies", {
      method: editingId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await response.json();
    if (!response.ok) {
      setMessage(data.message ?? "The society could not be saved.");
      return;
    }
    setForm(emptyForm);
    setEditingId(null);
    await refresh();
  }

  async function run(path: string, body?: unknown) {
    setMessage("");
    const response = await fetch(path, {
      method: "POST",
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      setMessage(data.message ?? "The society action failed.");
      return;
    }
    await refresh();
  }

  async function importCsv(file: File | undefined) {
    if (!file) {
      return;
    }
    const payload = new FormData();
    payload.append("file", file);
    const response = await fetch("/api/admin/societies/import", { method: "POST", body: payload });
    const data = await response.json();
    setMessage(response.ok ? `Imported ${data.created}, skipped ${data.skipped}.` : data.message ?? "Import failed.");
    if (response.ok) {
      await refresh();
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-3xl font-bold">Societies</h1>
      <p className="mt-2 text-muted">Approve new names, mark served societies, and group demand by building.</p>

      <form onSubmit={onSubmit} className="mt-6 grid gap-3 rounded-2xl border border-line bg-white p-5 md:grid-cols-2">
        <label className="text-sm font-semibold">
          Name
          <input className="mt-1 w-full rounded-xl border border-line px-3 py-3" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
        </label>
        <label className="text-sm font-semibold">
          City
          <select className="mt-1 w-full rounded-xl border border-line px-3 py-3" value={form.city} onChange={(event) => setForm({ ...form, city: event.target.value })}>
            {cities.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
        <label className="text-sm font-semibold">
          Sector or area
          <input className="mt-1 w-full rounded-xl border border-line px-3 py-3" value={form.sector_or_area} onChange={(event) => setForm({ ...form, sector_or_area: event.target.value })} />
        </label>
        <label className="text-sm font-semibold">
          Aliases, separated by |
          <input className="mt-1 w-full rounded-xl border border-line px-3 py-3" value={form.aliases} onChange={(event) => setForm({ ...form, aliases: event.target.value })} />
        </label>
        <fieldset className="md:col-span-2">
          <legend className="text-sm font-semibold">Served services</legend>
          <div className="mt-2 flex flex-wrap gap-3">
            {services.map((service) => (
              <label key={service.id} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.served_service_ids.includes(service.id)}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      served_service_ids: event.target.checked
                        ? [...form.served_service_ids, service.id]
                        : form.served_service_ids.filter((id) => id !== service.id),
                    })
                  }
                />
                {service.name}
              </label>
            ))}
          </div>
        </fieldset>
        <button type="submit" className="inline-flex min-h-12 items-center justify-center rounded-xl bg-teal px-4 font-semibold text-white">
          {editingId ? "Save society" : "Add society"}
        </button>
      </form>

      <div className="mt-6 flex flex-wrap gap-3">
        <input className="min-h-11 rounded-xl border border-line px-3" placeholder="Search" value={query} onChange={(event) => setQuery(event.target.value)} />
        <select className="min-h-11 rounded-xl border border-line px-3" value={city} onChange={(event) => setCity(event.target.value)}>
          <option value="">All cities</option>
          {cities.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
        <button
          type="button"
          className="inline-flex min-h-11 items-center font-semibold text-teal underline"
          onClick={async () => {
            const response = await fetch("/api/admin/societies/export");
            const blob = await response.blob();
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = "societies.csv";
            link.click();
            URL.revokeObjectURL(url);
          }}
        >
          Export CSV
        </button>
        <label className="inline-flex min-h-11 items-center font-semibold text-teal">
          Import CSV
          <input className="ml-2" type="file" accept=".csv,text/csv" onChange={(event) => importCsv(event.target.files?.[0])} />
        </label>
      </div>

      {message ? <p className="mt-3 text-sm">{message}</p> : null}

      <div className="mt-6 overflow-x-auto rounded-2xl border border-line bg-white">
        <table className="min-w-full text-left text-sm">
          <thead>
            <tr className="border-b border-line">
              <th className="px-4 py-3">Society</th>
              <th className="px-4 py-3">City</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Enquiries</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((society) => (
              <tr key={society.id} className="border-b border-line align-top">
                <td className="px-4 py-3">
                  <p className="font-semibold">{society.name}</p>
                  <p className="text-muted">{society.sector_or_area || "Sector not set"}</p>
                </td>
                <td className="px-4 py-3">{society.city}</td>
                <td className="px-4 py-3 capitalize">
                  {society.status}
                  {society.active ? "" : " · inactive"}
                </td>
                <td className="px-4 py-3">{society.leads_count}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      className="font-semibold text-teal"
                      onClick={() => {
                        setEditingId(society.id);
                        setForm({
                          name: society.name,
                          aliases: (society.aliases ?? []).join("|"),
                          sector_or_area: society.sector_or_area ?? "",
                          city: society.city,
                          pincode: society.pincode ?? "",
                          source: society.source ?? "admin",
                          served_service_ids: society.served_service_ids ?? [],
                        });
                      }}
                    >
                      Edit
                    </button>
                    {society.status === "pending" ? (
                      <button type="button" className="font-semibold text-teal" onClick={() => run(`/api/admin/societies/${society.id}/approve`)}>
                        Approve
                      </button>
                    ) : null}
                    {society.active ? (
                      <button type="button" className="font-semibold" onClick={() => run(`/api/admin/societies/${society.id}/deactivate`)}>
                        Deactivate
                      </button>
                    ) : null}
                    <select
                      className="rounded-lg border border-line px-2 py-1"
                      value={mergeInto[society.id] ?? ""}
                      onChange={(event) => setMergeInto({ ...mergeInto, [society.id]: event.target.value })}
                    >
                      <option value="">Merge into</option>
                      {societies
                        .filter((item) => item.id !== society.id && item.city === society.city)
                        .map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.name}
                          </option>
                        ))}
                    </select>
                    <button
                      type="button"
                      className="font-semibold text-teal"
                      onClick={() => mergeInto[society.id] && run(`/api/admin/societies/${society.id}/merge`, { into_id: Number(mergeInto[society.id]) })}
                    >
                      Merge
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="mt-10 text-2xl font-bold">Demand by society</h2>
      <div className="mt-4 overflow-x-auto rounded-2xl border border-line bg-white">
        <table className="min-w-full text-left text-sm">
          <thead>
            <tr className="border-b border-line">
              <th className="px-4 py-3">Society</th>
              <th className="px-4 py-3">Service</th>
              <th className="px-4 py-3">Enquiries</th>
              <th className="px-4 py-3">Flats</th>
            </tr>
          </thead>
          <tbody>
            {demand.map((row) => (
              <tr key={`${row.society_id}-${row.service}`} className="border-b border-line">
                <td className="px-4 py-3">
                  {row.society}
                  <span className="block text-muted">
                    {row.sector_or_area ? `${row.sector_or_area}, ` : ""}
                    {row.city}
                  </span>
                </td>
                <td className="px-4 py-3">{row.service}</td>
                <td className="px-4 py-3">{row.enquiry_count}</td>
                <td className="px-4 py-3">{row.flat_count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
