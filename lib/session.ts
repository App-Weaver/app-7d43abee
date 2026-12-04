import "server-only";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/server";

export type SessionUser = { id: string; name: string | null; email: string | null };

/** Verifies the Neon Auth session on the server. Returns null when signed out. */
export async function getUser(): Promise<SessionUser | null> {
  try {
    const { data } = await auth.getSession();
    const user = data?.user;
    if (!user?.id) return null;
    return { id: user.id, name: user.name ?? null, email: user.email ?? null };
  } catch {
    return null;
  }
}

/** For pages: redirect to sign-in when not authenticated. */
export async function requireUser(next?: string): Promise<SessionUser> {
  const user = await getUser();
  if (!user) {
    const qs = next ? `?next=${encodeURIComponent(next)}` : "";
    redirect(`/auth/sign-in${qs}`);
  }
  return user;
}

/** For server actions / route handlers: throw when not authenticated. */
export async function requireActionUser(): Promise<SessionUser> {
  const user = await getUser();
  if (!user) throw new Error("Unauthorized");
  return user;
}
