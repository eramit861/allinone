import { redirect } from "next/navigation";
import { AdminNav } from "@/components/admin/AdminNav";
import { CatalogueEditor } from "@/components/admin/CatalogueEditor";
import { laravelFetch } from "@/lib/adminApi";

export default async function AdminCataloguePage() {
  const me = await laravelFetch("/auth/me");

  if (!me.ok) {
    redirect("/admin/login");
  }

  const session = (await me.json()) as { user: { role: string } };

  if (session.user.role !== "admin") {
    redirect("/admin/users");
  }

  const catalogue = await laravelFetch("/admin/catalogue");
  const data = await catalogue.json();

  return (
    <>
      <AdminNav role={session.user.role} />
      <CatalogueEditor initialData={data} />
    </>
  );
}
