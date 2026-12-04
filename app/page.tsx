import Link from "next/link";
import { redirect } from "next/navigation";
import { Logo } from "@/components/Logo";
import { getUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function Home() {
  const user = await getUser();
  if (user) redirect("/lists");

  const features = [
    { title: "A list for every day", body: "New lists are named for today — like “Dec 4” — so your trips stay organized." },
    { title: "Drag to reorder", body: "Arrange items in the order you walk the store. Check them off as you go." },
    { title: "See your habits", body: "Charts show what you buy most, when you shop, and how often you finish lists." },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-brand-50 to-stone-50">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-4 py-5">
        <Logo />
        <div className="flex gap-2">
          <Link href="/auth/sign-in" className="btn-ghost">Sign in</Link>
          <Link href="/auth/sign-up" className="btn-primary">Get started</Link>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 pb-20 pt-12">
        <section className="max-w-2xl">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Shopping lists that keep up with your day.</h1>
          <p className="mt-4 text-lg text-stone-600">
            Jot down what you need, drag items into store order, check them off, and mark the trip done. Basket keeps
            track of it all so you can spot your patterns over time.
          </p>
          <div className="mt-8 flex gap-3">
            <Link href="/auth/sign-up" className="btn-primary px-6 py-3 text-base">Create your first list</Link>
            <Link href="/auth/sign-in" className="btn-secondary px-6 py-3 text-base">I have an account</Link>
          </div>
        </section>
        <section className="mt-16 grid gap-4 sm:grid-cols-3">
          {features.map((f) => (
            <div key={f.title} className="card p-5">
              <h2 className="font-semibold">{f.title}</h2>
              <p className="mt-2 text-sm text-stone-600">{f.body}</p>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}
