"use client";

import { useMemo, useState } from "react";

type Price = {
  labour_paise: number;
  materials_paise: number;
  margin_paise: number;
  gst_paise: number;
  total_paise: number;
};

type Task = {
  id: number;
  name: string;
  unit: string;
  typical_minutes: number;
  staff_required: number;
  material_cost_paise: number;
  approval_status: string;
  price_with_materials: Price;
};

type Service = {
  id: number;
  name: string;
  tasks: Task[];
};

type Category = {
  id: number;
  name: string;
  services: Service[];
};

type Catalogue = {
  settings: { margin_percent: number; gst_percent: number };
  categories: Category[];
};

function rupees(paise: number) {
  return `₹${(paise / 100).toFixed(2)}`;
}

export function CatalogueEditor({ initialData }: { initialData: Catalogue }) {
  const [data, setData] = useState(initialData);
  const [message, setMessage] = useState("");
  const [selected, setSelected] = useState<number[]>([]);

  const tasks = useMemo(
    () => data.categories.flatMap((category) => category.services.flatMap((service) => service.tasks)),
    [data],
  );

  function updateTask(id: number, field: keyof Task, value: number) {
    setData((current) => ({
      ...current,
      categories: current.categories.map((category) => ({
        ...category,
        services: category.services.map((service) => ({
          ...service,
          tasks: service.tasks.map((task) => (task.id === id ? { ...task, [field]: value } : task)),
        })),
      })),
    }));
  }

  async function saveBulk() {
    setMessage("");
    const response = await fetch("/api/admin/catalogue/tasks/bulk", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tasks: tasks.map((task) => ({
          id: task.id,
          typical_minutes: Number(task.typical_minutes),
          staff_required: Number(task.staff_required),
          material_cost_paise: Number(task.material_cost_paise),
        })),
      }),
    });
    const payload = await response.json();
    setMessage(response.ok ? "Draft catalogue saved. Edited tasks need approval again." : payload.message ?? "Save failed.");
    if (response.ok) {
      window.location.reload();
    }
  }

  async function approveSelected() {
    const ids = selected.length ? selected : tasks.map((task) => task.id);
    const response = await fetch("/api/admin/catalogue/tasks/approve", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ task_ids: ids }),
    });
    const payload = await response.json();
    setMessage(response.ok ? `Approved ${payload.approved} tasks.` : payload.message ?? "Approval failed.");
    if (response.ok) {
      window.location.reload();
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-3xl font-bold">Service catalogue</h1>
      <p className="mt-2 max-w-3xl text-muted">
        Draft prices are for office use only. Public pages never show rates. Margin is {data.settings.margin_percent}% and GST is {data.settings.gst_percent}%.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <button type="button" onClick={saveBulk} className="inline-flex min-h-12 items-center rounded-xl bg-teal px-4 font-semibold text-white">
          Save bulk edits
        </button>
        <button type="button" onClick={approveSelected} className="inline-flex min-h-12 items-center rounded-xl bg-saffron px-4 font-semibold">
          Approve selected or all
        </button>
      </div>
      {message ? <p className="mt-4 font-semibold text-teal">{message}</p> : null}

      {data.categories.map((category) => (
        <section key={category.id} className="mt-10">
          <h2 className="text-2xl font-bold">{category.name}</h2>
          {category.services.map((service) => (
            <div key={service.id} className="mt-6 overflow-x-auto rounded-2xl border border-line bg-white">
              <h3 className="border-b border-line px-4 py-3 text-xl font-semibold">{service.name}</h3>
              <table className="min-w-full text-left text-sm">
                <thead className="bg-sand">
                  <tr>
                    <th className="px-3 py-2"> </th>
                    <th className="px-3 py-2">Task</th>
                    <th className="px-3 py-2">Unit</th>
                    <th className="px-3 py-2">Minutes</th>
                    <th className="px-3 py-2">Staff</th>
                    <th className="px-3 py-2">Materials ₹</th>
                    <th className="px-3 py-2">Margin</th>
                    <th className="px-3 py-2">Draft total</th>
                    <th className="px-3 py-2">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {service.tasks.map((task) => (
                    <tr key={task.id} className="border-t border-line">
                      <td className="px-3 py-2">
                        <input
                          type="checkbox"
                          checked={selected.includes(task.id)}
                          onChange={(event) =>
                            setSelected((current) =>
                              event.target.checked ? [...current, task.id] : current.filter((id) => id !== task.id),
                            )
                          }
                        />
                      </td>
                      <td className="px-3 py-2 font-semibold">{task.name}</td>
                      <td className="px-3 py-2">{task.unit}</td>
                      <td className="px-3 py-2">
                        <input
                          className="w-20 rounded-lg border border-line px-2 py-1"
                          type="number"
                          step="0.01"
                          value={task.typical_minutes}
                          onChange={(event) => updateTask(task.id, "typical_minutes", Number(event.target.value))}
                        />
                      </td>
                      <td className="px-3 py-2">
                        <input
                          className="w-16 rounded-lg border border-line px-2 py-1"
                          type="number"
                          value={task.staff_required}
                          onChange={(event) => updateTask(task.id, "staff_required", Number(event.target.value))}
                        />
                      </td>
                      <td className="px-3 py-2">
                        <input
                          className="w-24 rounded-lg border border-line px-2 py-1"
                          type="number"
                          value={task.material_cost_paise / 100}
                          onChange={(event) => updateTask(task.id, "material_cost_paise", Math.round(Number(event.target.value) * 100))}
                        />
                      </td>
                      <td className="px-3 py-2">{rupees(task.price_with_materials.margin_paise)}</td>
                      <td className="px-3 py-2">{rupees(task.price_with_materials.total_paise)}</td>
                      <td className="px-3 py-2 uppercase">{task.approval_status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}
