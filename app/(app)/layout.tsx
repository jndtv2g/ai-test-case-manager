import { requireSession } from "@/lib/auth/session";
import { AppHeader } from "@/components/app-header";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireSession();

  return (
    <div className="min-h-screen">
      <AppHeader
        name={session.user.name ?? "User"}
        email={session.user.email ?? ""}
        role={session.user.role}
      />
      <div className="mx-auto max-w-5xl px-4 py-8">{children}</div>
    </div>
  );
}
