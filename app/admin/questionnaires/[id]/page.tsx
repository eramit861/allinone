import { redirect } from "next/navigation";
import { AdminNav } from "@/components/admin/AdminNav";
import { QuestionnaireEditor } from "@/components/admin/QuestionnaireEditor";
import { laravelFetch } from "@/lib/adminApi";

export default async function AdminQuestionnaireEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const me = await laravelFetch("/auth/me");
  if (!me.ok) {
    redirect("/admin/login");
  }

  const session = (await me.json()) as { user: { role: string } };
  if (session.user.role !== "admin") {
    redirect("/admin/users");
  }

  const { id } = await params;
  const response = await laravelFetch(`/admin/questionnaires/${id}`);
  const data = await response.json();

  return (
    <>
      <AdminNav role={session.user.role} />
      <QuestionnaireEditor
        questionnaireId={data.questionnaire.id}
        serviceName={data.questionnaire.service.name}
        initialQuestions={data.questionnaire.questions}
      />
    </>
  );
}
