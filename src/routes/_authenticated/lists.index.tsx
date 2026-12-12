import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { ListTodo, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { ConfirmDeleteList } from "@/components/todo/ConfirmDelete";
import { InlineEdit } from "@/components/todo/InlineEdit";
import { useCreateList, useDeleteList, useLists, useRenameList } from "@/hooks/use-lists";
import { LIST_NAME_MAX, listNameSchema } from "@/lib/validation";

export const Route = createFileRoute("/_authenticated/lists/")({
  head: () => ({ meta: [
    { title: "Your lists — Tickly" },
    { name: "description", content: "Manage your private to-do lists and see what's still open." },
    { property: "og:title", content: "Your lists — Tickly" },
    { property: "og:description", content: "Manage your private to-do lists and see what's still open." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: ListsPage,
});

function ListsPage() {
  const { data, isPending, isError, refetch } = useLists();
  const create = useCreateList();
  const rename = useRenameList();
  const del = useDeleteList();
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<{ id: string; name: string } | null>(null);

  function onCreate(e: FormEvent) {
    e.preventDefault();
    const parsed = listNameSchema.safeParse(name);
    if (!parsed.success) return setError(parsed.error.issues[0]?.message ?? "Invalid name");
    create.mutate(parsed.data, { onSuccess: () => setName("") });
  }

  return (
    <div>
      <h1 className="text-3xl font-semibold tracking-tight">Your lists</h1>
      <form onSubmit={onCreate} className="mt-6" noValidate>
        <Label htmlFor="new-list">New list</Label>
        <div className="mt-1.5 flex gap-2">
          <Input id="new-list" className="h-11" placeholder="e.g. Groceries" maxLength={LIST_NAME_MAX} value={name}
            onChange={(e) => { setName(e.target.value); setError(null); }} aria-invalid={!!error} />
          <Button type="submit" className="h-11" disabled={create.isPending}><Plus aria-hidden="true" />Create</Button>
        </div>
        {error && <p className="mt-1 text-sm text-destructive">{error}</p>}
      </form>

      <div className="mt-8">
        {isPending ? (
          <div className="space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-16 w-full" />)}</div>
        ) : isError ? (
          <div className="rounded-xl border p-6 text-center">
            <p>Couldn't load your lists.</p>
            <Button variant="outline" className="mt-3 h-11" onClick={() => void refetch()}>Try again</Button>
          </div>
        ) : data.length === 0 ? (
          <div className="rounded-2xl border border-dashed p-10 text-center">
            <ListTodo className="mx-auto size-10 text-muted-foreground" aria-hidden="true" />
            <h2 className="mt-3 text-lg font-medium">Create your first list</h2>
            <p className="mt-1 text-sm text-muted-foreground">Give it a name above — like “Groceries” or “This week”.</p>
            <Button className="mt-4 h-11" onClick={() => document.getElementById("new-list")?.focus()}>Create your first list</Button>
          </div>
        ) : (
          <ul className="space-y-2">
            {data.map((l) => (
              <li key={l.id} className="flex items-center gap-2 rounded-xl border bg-card p-2 pl-4">
                {editing === l.id ? (
                  <InlineEdit initial={l.name} label="List name" schema={listNameSchema} maxLength={LIST_NAME_MAX}
                    onSave={(v) => rename.mutate({ id: l.id, name: v })} onDone={() => setEditing(null)} />
                ) : (
                  <Link to="/lists/$listId" params={{ listId: l.id }} className="flex min-h-11 min-w-0 flex-1 items-center justify-between gap-3 rounded-md">
                    <span className="truncate font-medium">{l.name}</span>
                    <span className="shrink-0 text-sm text-muted-foreground">{l.openCount} open</span>
                  </Link>
                )}
                <Button variant="ghost" size="icon" className="size-11 shrink-0" aria-label={`Rename ${l.name}`} onClick={() => setEditing(l.id)}><Pencil /></Button>
                <Button variant="ghost" size="icon" className="size-11 shrink-0" aria-label={`Delete ${l.name}`} onClick={() => setToDelete({ id: l.id, name: l.name })}><Trash2 /></Button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <ConfirmDeleteList listName={toDelete?.name ?? null} onOpenChange={(o) => { if (!o) setToDelete(null); }}
        onConfirm={() => { if (toDelete) del.mutate(toDelete.id); setToDelete(null); }} />
    </div>
  );
}
