import { notFound } from "next/navigation";
import { ListEditor } from "@/components/ListEditor";
import { getList } from "@/lib/lists";
import { requireUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function ListPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser(`/lists/${id}`);
  const list = await getList(user.id, id);
  if (!list) notFound();
  return <ListEditor initial={list} />;
}
