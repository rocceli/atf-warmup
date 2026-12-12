import { z } from "zod";

export const PASSWORD_MIN = 8;
export const LIST_NAME_MAX = 100;
export const ITEM_TEXT_MAX = 500;

export const emailSchema = z
  .string()
  .trim()
  .min(1, { message: "Email is required" })
  .max(255, { message: "Email must be 255 characters or fewer" })
  .email({ message: "Enter a valid email address" });

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, { message: "Password is required" }),
});

export const signupSchema = z.object({
  email: emailSchema,
  password: z
    .string()
    .min(1, { message: "Password is required" })
    .min(PASSWORD_MIN, { message: `Password must be at least ${PASSWORD_MIN} characters` })
    .max(72, { message: "Password must be 72 characters or fewer" }),
});

export const listNameSchema = z
  .string()
  .trim()
  .min(1, { message: "List name can't be empty" })
  .max(LIST_NAME_MAX, { message: `List name must be ${LIST_NAME_MAX} characters or fewer` });

export const itemTextSchema = z
  .string()
  .trim()
  .min(1, { message: "Item can't be empty" })
  .max(ITEM_TEXT_MAX, { message: `Item must be ${ITEM_TEXT_MAX} characters or fewer` });

export const uuidSchema = z.string().uuid();

export type FieldErrors<K extends string> = Partial<Record<K, string>>;

/** Collect the first message per field from a zod error. */
export function fieldErrors<K extends string>(error: z.ZodError): FieldErrors<K> {
  const out: FieldErrors<K> = {};
  for (const issue of error.issues) {
    const key = issue.path[0];
    if (typeof key === "string" && !(key in out)) out[key as K] = issue.message;
  }
  return out;
}

/** Only allow same-origin relative paths as post-login targets. */
export function safeRedirect(value: unknown): string | undefined {
  return typeof value === "string" && value.startsWith("/") && !value.startsWith("//") && !/[\\\u0000-\u0020\u007f]/.test(value)
    ? value
    : undefined;
}
