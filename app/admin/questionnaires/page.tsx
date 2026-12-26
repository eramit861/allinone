import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminNav } from "@/components/admin/AdminNav";
import { laravelFetch } from "@/lib/adminApi";

export default async function AdminQuestionnairesPage() {
  const me = await laravelFetch("/auth/me");
  if (!me.ok) {
    redirect("/admin/login");
  }

  const session = (await me.json()) as { user: { role: string } };
  if (session.user.role !== "admin") {
    redirect("/admin/users");
  }

  const response = await laravelFetch("/admin/questionnaires");
  const data = await response.json();

  return (
    <>
      <AdminNav role={session.user.role} />
      <div className="mx-auto max-w-4xl px-4 py-8">
        <h1 className="text-3xl font-bold">Questionnaires</h1>
        <ul className="mt-6 space-y-3">
          {(data.questionnaires ?? []).map(
            (item: { id: number; service: { name: string }; question_count: number }) => (
              <li key={item.id} className="rounded-2xl border border-line bg-white p-4">
                <Link href={`/admin/questionnaires/${item.id}`} className="font-semibold text-teal">
                  {item.service.name}
                </Link>
                <p className="text-sm text-muted">{item.question_count} questions</p>
              </li>
            ),
          )}
        </ul>
      </div>
    </>
  );
}
