export function AuthCard({
  title,
  intro,
  children,
}: {
  title: string;
  intro: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-12 pb-28 md:pb-12">
      <h1 className="text-3xl font-bold">{title}</h1>
      <p className="mt-2 text-muted">{intro}</p>
      <div className="mt-8 rounded-2xl border border-line bg-white p-6">{children}</div>
    </div>
  );
}

export const authFieldClass = "mt-1 min-h-12 w-full rounded-xl border border-line px-3 font-normal";
