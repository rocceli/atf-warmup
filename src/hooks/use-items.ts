import { useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { listsKey, type ListSummary } from "@/hooks/use-lists";

export type Item = { id: string; list_id: string; text: string; done: boolean; created_at: string };

export const itemsKey = (listId: string) => ["items", listId] as const;

/** Open items first (oldest first), done items below. */
export function sortItems(items: Item[]): Item[] {
  return [...items].sort((a, b) =>
    a.done === b.done ? a.created_at.localeCompare(b.created_at) : a.done ? 1 : -1,
  );
}

export function useItems(listId: string, enabled: boolean) {
  return useQuery({
    queryKey: itemsKey(listId),
    enabled,
    queryFn: async (): Promise<Item[]> => {
      const { data, error } = await supabase
        .from("items")
        .select("id, list_id, text, done, created_at")
        .eq("list_id", listId)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return data;
    },
  });
}

function adjustOpenCount(qc: QueryClient, listId: string, delta: number) {
  if (delta === 0) return;
  qc.setQueryData<ListSummary[]>(listsKey, (old) =>
    old?.map((l) => (l.id === listId ? { ...l, openCount: Math.max(0, l.openCount + delta) } : l)),
  );
}

async function snapshot(qc: QueryClient, listId: string) {
  await qc.cancelQueries({ queryKey: itemsKey(listId) });
  await qc.cancelQueries({ queryKey: listsKey });
  return {
    prevItems: qc.getQueryData<Item[]>(itemsKey(listId)),
    prevLists: qc.getQueryData<ListSummary[]>(listsKey),
  };
}

type Snap = Awaited<ReturnType<typeof snapshot>>;

function useItemMutation<V>(
  listId: string,
  fn: (v: V) => Promise<void>,
  optimistic: (qc: QueryClient, v: V) => void,
  errorMessage: string,
) {
  const qc = useQueryClient();
  return useMutation<void, Error, V, Snap>({
    mutationFn: fn,
    onMutate: async (v) => {
      const snap = await snapshot(qc, listId);
      optimistic(qc, v);
      return snap;
    },
    onError: (_e, _v, ctx) => {
      qc.setQueryData(itemsKey(listId), ctx?.prevItems);
      qc.setQueryData(listsKey, ctx?.prevLists);
      toast.error(errorMessage);
    },
    onSettled: () => {
      void qc.invalidateQueries({ queryKey: itemsKey(listId) });
      void qc.invalidateQueries({ queryKey: listsKey });
    },
  });
}

export function useAddItem(listId: string) {
  return useItemMutation<{ tempId: string; text: string }>(
    listId,
    async ({ text }) => {
      const { error } = await supabase.from("items").insert({ list_id: listId, text });
      if (error) throw error;
    },
    (qc, { tempId, text }) => {
      const item: Item = { id: tempId, list_id: listId, text, done: false, created_at: new Date().toISOString() };
      qc.setQueryData<Item[]>(itemsKey(listId), (old) => [...(old ?? []), item]);
      adjustOpenCount(qc, listId, 1);
    },
    "Couldn't add the item. Please try again.",
  );
}

export function useToggleItem(listId: string) {
  return useItemMutation<{ id: string; done: boolean }>(
    listId,
    async ({ id, done }) => {
      const { error } = await supabase.from("items").update({ done }).eq("id", id);
      if (error) throw error;
    },
    (qc, { id, done }) => {
      const current = qc.getQueryData<Item[]>(itemsKey(listId))?.find((i) => i.id === id);
      qc.setQueryData<Item[]>(itemsKey(listId), (old) => old?.map((i) => (i.id === id ? { ...i, done } : i)));
      if (current && current.done !== done) adjustOpenCount(qc, listId, done ? -1 : 1);
    },
    "Couldn't update the item. Please try again.",
  );
}

export function useEditItem(listId: string) {
  return useItemMutation<{ id: string; text: string }>(
    listId,
    async ({ id, text }) => {
      const { error } = await supabase.from("items").update({ text }).eq("id", id);
      if (error) throw error;
    },
    (qc, { id, text }) => {
      qc.setQueryData<Item[]>(itemsKey(listId), (old) => old?.map((i) => (i.id === id ? { ...i, text } : i)));
    },
    "Couldn't save the item. Please try again.",
  );
}

export function useDeleteItem(listId: string) {
  return useItemMutation<{ id: string }>(
    listId,
    async ({ id }) => {
      const { error } = await supabase.from("items").delete().eq("id", id);
      if (error) throw error;
    },
    (qc, { id }) => {
      const current = qc.getQueryData<Item[]>(itemsKey(listId))?.find((i) => i.id === id);
      qc.setQueryData<Item[]>(itemsKey(listId), (old) => old?.filter((i) => i.id !== id));
      if (current && !current.done) adjustOpenCount(qc, listId, -1);
    },
    "Couldn't delete the item. Please try again.",
  );
}
