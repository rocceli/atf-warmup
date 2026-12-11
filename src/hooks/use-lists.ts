import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { uuidSchema } from "@/lib/validation";

export type ListSummary = { id: string; name: string; created_at: string; openCount: number };
export type ListDetail = { id: string; name: string };

export const listsKey = ["lists"] as const;
export const listKey = (id: string) => ["list", id] as const;

async function fetchLists(): Promise<ListSummary[]> {
  const { data, error } = await supabase
    .from("lists")
    .select("id, name, created_at, items(count)")
    .eq("items.done", false)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data.map((l) => ({
    id: l.id,
    name: l.name,
    created_at: l.created_at,
    openCount: l.items[0]?.count ?? 0,
  }));
}

export function useLists() {
  return useQuery({ queryKey: listsKey, queryFn: fetchLists });
}

export function useList(id: string) {
  return useQuery({
    queryKey: listKey(id),
    queryFn: async (): Promise<ListDetail | null> => {
      if (!uuidSchema.safeParse(id).success) return null;
      const { data, error } = await supabase.from("lists").select("id, name").eq("id", id).maybeSingle();
      if (error) throw error;
      return data;
    },
  });
}

export function useCreateList() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (name: string) => {
      const { data, error } = await supabase.from("lists").insert({ name }).select("id, name, created_at").single();
      if (error) throw error;
      return data;
    },
    onSuccess: (row) => {
      qc.setQueryData<ListSummary[]>(listsKey, (old) => [{ ...row, openCount: 0 }, ...(old ?? [])]);
    },
    onError: () => toast.error("Couldn't create the list. Please try again."),
    onSettled: () => qc.invalidateQueries({ queryKey: listsKey }),
  });
}

export function useRenameList() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, name }: { id: string; name: string }) => {
      const { error } = await supabase.from("lists").update({ name }).eq("id", id);
      if (error) throw error;
    },
    onMutate: async ({ id, name }) => {
      await qc.cancelQueries({ queryKey: listsKey });
      await qc.cancelQueries({ queryKey: listKey(id) });
      const prevLists = qc.getQueryData<ListSummary[]>(listsKey);
      const prevList = qc.getQueryData<ListDetail | null>(listKey(id));
      qc.setQueryData<ListSummary[]>(listsKey, (old) => old?.map((l) => (l.id === id ? { ...l, name } : l)));
      qc.setQueryData<ListDetail | null>(listKey(id), (old) => (old ? { ...old, name } : old));
      return { prevLists, prevList };
    },
    onError: (_e, { id }, ctx) => {
      qc.setQueryData(listsKey, ctx?.prevLists);
      qc.setQueryData(listKey(id), ctx?.prevList);
      toast.error("Couldn't rename the list. Please try again.");
    },
    onSettled: (_d, _e, { id }) => {
      void qc.invalidateQueries({ queryKey: listsKey });
      void qc.invalidateQueries({ queryKey: listKey(id) });
    },
  });
}

export function useDeleteList() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("lists").delete().eq("id", id);
      if (error) throw error;
    },
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: listsKey });
      const prev = qc.getQueryData<ListSummary[]>(listsKey);
      qc.setQueryData<ListSummary[]>(listsKey, (old) => old?.filter((l) => l.id !== id));
      return { prev };
    },
    onError: (_e, _id, ctx) => {
      qc.setQueryData(listsKey, ctx?.prev);
      toast.error("Couldn't delete the list. Please try again.");
    },
    onSuccess: (_d, id) => {
      qc.removeQueries({ queryKey: listKey(id) });
      qc.removeQueries({ queryKey: ["items", id] });
    },
    onSettled: () => qc.invalidateQueries({ queryKey: listsKey }),
  });
}
