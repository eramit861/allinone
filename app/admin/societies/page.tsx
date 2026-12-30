import { redirect } from "next/navigation";
import { AdminNav } from "@/components/admin/AdminNav";
import { SocietyManager } from "@/components/admin/SocietyManager";
import { laravelFetch } from "@/lib/adminApi";

export default async function AdminSocietiesPage() {
  const me = await laravelFetch("/auth/me");
  if (!me.ok) {
    redirect("/admin/login");
  }

  const session = (await me.json()) as { user: { role: string } };
  const [societiesResponse, demandResponse] = await Promise.all([
    laravelFetch("/admin/societies"),
    laravelFetch("/admin/societies/demand"),
  ]);
  const societiesData = await societiesResponse.json();
  const demandData = await demandResponse.json();

  return (
    <>
      <AdminNav role={session.user.role} />
      <SocietyManager
        initialSocieties={societiesData.societies ?? []}
        services={societiesData.services ?? []}
        cities={societiesData.cities ?? []}
        initialDemand={demandData.demand ?? []}
      />
    </>
  );
}
