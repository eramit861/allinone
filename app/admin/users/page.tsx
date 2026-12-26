import { redirect } from "next/navigation";
import { AdminNav } from "@/components/admin/AdminNav";
import { TeamManager } from "@/components/admin/TeamManager";
import { laravelFetch } from "@/lib/adminApi";

export default async function AdminUsersPage() {
  const me = await laravelFetch("/auth/me");

  if (!me.ok) {
    redirect("/admin/login");
  }

  const session = (await me.json()) as { user: { role: string } };
  const usersResponse = await laravelFetch("/admin/users");
  const usersData = await usersResponse.json();

  return (
    <>
      <AdminNav role={session.user.role} />
      <TeamManager role={session.user.role} initialUsers={usersData.users ?? []} />
    </>
  );
}
