import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { ArrowLeft, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { InlineEdit } from "@/components/todo/InlineEdit";
import { useList } from "@/hooks/use-lists";
import { sortItems, useAddItem, useDeleteItem, useEditItem, useItems, useToggleItem } from "@/hooks/use-items";
import { ITEM_TEXT_MAX, itemTextSchema } from "@/lib/validation";

export const Route = createFileRoute("/_authenticated/lists/$listId")({
  head: () => ({ meta: [
    { title: "Your to-do items — Tickly" },
    { name: "description", content: "Add, edit, and tick off items in your private Tickly list." },
    { property: "og:title", content: "Your to-do items — Tickly" },
    { property: "og:description", content: "Add, edit, and tick off items in your private Tickly list." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: ListPage,
});

function ListPage() {
  const { listId } = Route.useParams();
  const list = useList(listId);
  const items = useItems(listId, !!list.data);
  const add = useAddItem(listId);
  const toggle = useToggleItem(listId);
  const edit = useEditItem(listId);
  const remove = useDeleteItem(listId);
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);

  if (list.isPending) return <div className="space-y-3"><Skeleton className="h-9 w-48" /><Skeleton className="h-14 w-full" /><Skeleton className="h-14 w-full" /></div>;
  if (list.isError) return <div className="text-center"><p>Couldn't load this list.</p><Button variant="outline" className="mt-3 h-11" onClick={() => void list.refetch()}>Try again</Button></div>;
  if (!list.data) return (
    <div className="py-16 text-center">
      <h1 className="text-2xl font-semibold">List not found</h1>
      <p className="mt-2 text-muted-foreground">This list doesn't exist or isn't yours.</p>
      <Button asChild className="mt-6 h-11"><Link to="/lists">Back to your lists</Link></Button>
    </div>
  );

  function onAdd(e: FormEvent) {
    e.preventDefault();
    const parsed = itemTextSchema.safeParse(text);
    if (!parsed.success) return setError(parsed.error.issues[0]?.message ?? "Invalid item");
    add.mutate({ tempId: `temp-${Date.now()}`, text: parsed.data });
    setText("");
  }

  return (
    <div>
      <Link to="/lists" className="inline-flex min-h-11 items-center gap-1 rounded-md text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" aria-hidden="true" />All lists</Link>
      <h1 className="mt-2 break-words text-3xl font-semibold tracking-tight">{list.data.name}</h1>
      <form onSubmit={onAdd} className="mt-6" noValidate>
        <Label htmlFor="new-item">Add an item</Label>
        <div className="mt-1.5 flex gap-2">
          <Input id="new-item" className="h-11" placeholder="What needs doing?" maxLength={ITEM_TEXT_MAX} value={text}
            onChange={(e) => { setText(e.target.value); setError(null); }} aria-invalid={!!error} />
          <Button type="submit" className="h-11" disabled={add.isPending}><Plus aria-hidden="true" />Add</Button>
        </div>
        {error && <p className="mt-1 text-sm text-destructive">{error}</p>}
      </form>
      <div className="mt-6">
        {items.isPending ? <div className="space-y-2"><Skeleton className="h-14 w-full" /><Skeleton className="h-14 w-full" /></div>
        : items.isError ? <Button variant="outline" className="h-11" onClick={() => void items.refetch()}>Retry loading items</Button>
        : items.data.length === 0 ? <p className="rounded-xl border border-dashed p-8 text-center text-muted-foreground">No items yet. Add your first one above.</p>
        : (
          <ul className="space-y-2">
            {sortItems(items.data).map((it) => (
              <li key={it.id} className="flex items-center gap-2 rounded-xl border bg-card p-2">
                <label className="flex size-11 shrink-0 cursor-pointer items-center justify-center">
                  <Checkbox checked={it.done} aria-label={`Mark "${it.text}" as ${it.done ? "not done" : "done"}`}
                    disabled={it.id.startsWith("temp-")} onCheckedChange={(c) => toggle.mutate({ id: it.id, done: c === true })} />
                </label>
                {editing === it.id ? (
                  <InlineEdit initial={it.text} label="Item text" schema={itemTextSchema} maxLength={ITEM_TEXT_MAX}
                    onSave={(v) => edit.mutate({ id: it.id, text: v })} onDone={() => setEditing(null)} />
                ) : (
                  <span className={`min-w-0 flex-1 break-words ${it.done ? "text-muted-foreground line-through" : ""}`}>{it.text}</span>
                )}
                <Button variant="ghost" size="icon" className="size-11 shrink-0" aria-label={`Edit "${it.text}"`} disabled={it.id.startsWith("temp-")} onClick={() => setEditing(it.id)}><Pencil /></Button>
                <Button variant="ghost" size="icon" className="size-11 shrink-0" aria-label={`Delete "${it.text}"`} disabled={it.id.startsWith("temp-")} onClick={() => remove.mutate({ id: it.id })}><Trash2 /></Button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
