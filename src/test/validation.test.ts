import { describe, expect, it } from "vitest";
import { itemTextSchema, listNameSchema, loginSchema, safeRedirect, signupSchema } from "@/lib/validation";

describe("auth validation", () => {
  it("rejects empty fields", () => {
    expect(loginSchema.safeParse({ email: "", password: "" }).success).toBe(false);
  });
  it("rejects invalid email", () => {
    expect(signupSchema.safeParse({ email: "nope", password: "12345678" }).success).toBe(false);
  });
  it("requires password of at least 8 characters on signup", () => {
    expect(signupSchema.safeParse({ email: "a@b.co", password: "1234567" }).success).toBe(false);
    expect(signupSchema.safeParse({ email: "a@b.co", password: "12345678" }).success).toBe(true);
  });
});

describe("content limits", () => {
  it("list names are trimmed and 1-100 chars", () => {
    expect(listNameSchema.safeParse("   ").success).toBe(false);
    expect(listNameSchema.parse("  Groceries ")).toBe("Groceries");
    expect(listNameSchema.safeParse("a".repeat(101)).success).toBe(false);
  });
  it("item text is 1-500 chars", () => {
    expect(itemTextSchema.safeParse("").success).toBe(false);
    expect(itemTextSchema.safeParse("a".repeat(500)).success).toBe(true);
    expect(itemTextSchema.safeParse("a".repeat(501)).success).toBe(false);
  });
});

describe("safeRedirect", () => {
  it("allows only same-origin paths", () => {
    expect(safeRedirect("/lists/abc")).toBe("/lists/abc");
    expect(safeRedirect("//evil.com")).toBeUndefined();
    expect(safeRedirect("https://evil.com")).toBeUndefined();
  });
  it("rejects paths that browsers normalize into external redirects", () => {
    expect(safeRedirect("/\t/evil.com")).toBeUndefined();
    expect(safeRedirect("/\\evil.com")).toBeUndefined();
    expect(safeRedirect("/lists?sort=open")).toBe("/lists?sort=open");
  });
});
