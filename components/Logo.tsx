import Link from "next/link";

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-2 font-semibold tracking-tight">
      <span className="grid h-8 w-8 place-items-center rounded-xl bg-brand-600 text-white">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
          <path d="M5 9h14l-1.5 10h-11L5 9z" strokeLinejoin="round" />
          <path d="M9 9l3-5 3 5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span>Basket</span>
    </Link>
  );
}
