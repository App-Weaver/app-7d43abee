import { ListCard } from "@/components/ListCard";
import { NewListForm } from "@/components/NewListForm";
import { getLists } from "@/lib/lists";
import { requireUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function ListsPage() {
  const user = await requireUser("/lists");
  const lists = await getLists(user.id);
  const active = lists.filter((l) => !l.isDone);
  const done = lists.filter((l) => l.isDone);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Your shopping lists</h1>
        <p className="text-sm text-stone-500">New lists are named for today by default.</p>
      </div>
      <NewListForm />

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-stone-500">Active ({active.length})</h2>
        {active.length === 0 ? (
          <p className="card p-6 text-center text-sm text-stone-500">No active lists. Create one above to get started.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {active.map((l) => (
              <ListCard key={l.id} list={l} />
            ))}
          </div>
        )}
      </section>

      {done.length > 0 && (
        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-stone-500">Done ({done.length})</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {done.map((l) => (
              <ListCard key={l.id} list={l} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
