import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { itemsKey, useToggleItem, type Item } from "@/hooks/use-items";
import { listsKey, type ListSummary } from "@/hooks/use-lists";

const mocks = vi.hoisted(() => ({ update: vi.fn(), error: vi.fn() }));
vi.mock("@/lib/supabase", () => ({ supabase: { from: () => ({ update: mocks.update }) } }));
vi.mock("sonner", () => ({ toast: { error: mocks.error } }));

describe("optimistic open-item counts", () => {
  it("decreases immediately on completion and restores the item and count on failure", async () => {
    const qc = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
    const item: Item = { id: "item", list_id: "list", text: "Buy apples", done: false, created_at: "2026-01-01" };
    const list: ListSummary = { id: "list", name: "Groceries", created_at: "2026-01-01", openCount: 1 };
    qc.setQueryData(itemsKey("list"), [item]);
    qc.setQueryData(listsKey, [list]);
    let finish: ((value: { error: Error }) => void) | undefined;
    const pending = new Promise<{ error: Error }>((resolve) => { finish = resolve; });
    mocks.update.mockReturnValue({ eq: () => pending });
    function Wrapper({ children }: { children: ReactNode }) {
      return <QueryClientProvider client={qc}>{children}</QueryClientProvider>;
    }
    const { result } = renderHook(() => useToggleItem("list"), { wrapper: Wrapper });
    act(() => result.current.mutate({ id: "item", done: true }));
    await waitFor(() => expect(qc.getQueryData<ListSummary[]>(listsKey)?.[0]?.openCount).toBe(0));
    expect(qc.getQueryData<Item[]>(itemsKey("list"))?.[0]?.done).toBe(true);
    if (!finish) throw new Error("The request was not started");
    act(() => finish?.({ error: new Error("Network failure") }));
    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(qc.getQueryData<ListSummary[]>(listsKey)?.[0]?.openCount).toBe(1);
    expect(qc.getQueryData<Item[]>(itemsKey("list"))?.[0]?.done).toBe(false);
    expect(mocks.error).toHaveBeenCalledTimes(1);
    qc.clear();
  });
});