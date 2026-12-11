import type { AuthErrors, AuthFields } from "@/components/todo/AuthForm";
import { MSG_DUPLICATE, signInErrorMessage, signUpErrorMessage } from "@/lib/auth-errors";
import { supabase } from "@/lib/supabase";
import { fieldErrors, loginSchema, signupSchema } from "@/lib/validation";

export async function submitLogin(values: AuthFields, onSuccess: () => Promise<void>): Promise<AuthErrors | void> {
  const parsed = loginSchema.safeParse(values);
  if (!parsed.success) return fieldErrors<"email" | "password">(parsed.error);
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { form: signInErrorMessage(error) };
  await onSuccess();
}

export async function submitSignup(values: AuthFields, onSuccess: () => Promise<void>): Promise<AuthErrors | void> {
  const parsed = signupSchema.safeParse(values);
  if (!parsed.success) return fieldErrors<"email" | "password">(parsed.error);
  const { data, error } = await supabase.auth.signUp({
    ...parsed.data,
    options: { emailRedirectTo: window.location.origin },
  });
  if (error) {
    const message = signUpErrorMessage(error);
    return message === MSG_DUPLICATE ? { email: message } : { form: message };
  }
  // With email confirmation on, an existing address returns a user with no identities.
  if (data.user && data.user.identities?.length === 0) return { email: MSG_DUPLICATE };
  if (data.session) {
    await onSuccess();
    return;
  }
  return { form: `Almost there! We sent a confirmation link to ${parsed.data.email}. Click it, then log in.` };
}
