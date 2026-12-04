import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/AuthForm";
import { Logo } from "@/components/Logo";
import { getUser } from "@/lib/session";
import { safeNext } from "@/lib/safe-next";

export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const user = await getUser();
  if (user) redirect(safeNext((await searchParams).next));
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 bg-gradient-to-b from-brand-50 to-stone-50 px-4">
      <Logo />
      <Suspense>
        <AuthForm mode="sign-in" />
      </Suspense>
    </div>
  );
}
