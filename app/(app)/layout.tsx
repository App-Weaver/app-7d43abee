import { AppNav } from "@/components/AppNav";
import { requireUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return (
    <>
      <AppNav name={user.name || user.email || "Account"} />
      <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
    </>
  );
}
