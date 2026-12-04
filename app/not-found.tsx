import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-center">
      <h1 className="text-2xl font-bold">Not found</h1>
      <p className="text-stone-500">That page or list doesn&apos;t exist.</p>
      <Link href="/lists" className="btn-primary">Back to lists</Link>
    </div>
  );
}
