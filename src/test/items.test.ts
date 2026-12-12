import { describe, expect, it } from "vitest";
import { sortItems, type Item } from "@/hooks/use-items";

describe("item ordering", () => {
  it("places done items below open items, oldest first within each group", () => {
    const items: Item[] = [
      { id: "done", list_id: "list", text: "Done", done: true, created_at: "2026-01-01" },
      { id: "new", list_id: "list", text: "New", done: false, created_at: "2026-01-03" },
      { id: "old", list_id: "list", text: "Old", done: false, created_at: "2026-01-02" },
    ];
    expect(sortItems(items).map((item) => item.id)).toEqual(["old", "new", "done"]);
    expect(items.map((item) => item.id)).toEqual(["done", "new", "old"]);
  });
});