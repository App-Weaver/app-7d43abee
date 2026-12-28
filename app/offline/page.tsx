import Link from "next/link";
import { Logo } from "@/components/Logo";

export default function OfflinePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-stone-50 px-4 text-center">
      <div className="card animate-fade-up w-full max-w-sm p-8">
        <div className="flex justify-center">
          <Logo href="/" />
        </div>
        <h1 className="mt-6 text-xl font-semibold text-stone-900">You’re offline</h1>
        <p className="mt-2 text-sm text-stone-600">
          Basket needs a connection to sync your shopping lists. Reconnect and try again.
        </p>
        <div className="mt-6 flex justify-center gap-2">
          <Link href="/lists" className="btn-primary">
            Try again
          </Link>
        </div>
      </div>
    </div>
  );
}
