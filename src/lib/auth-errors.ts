import type { AuthError } from "@supabase/supabase-js";

export const MSG_WRONG_CREDENTIALS = "Incorrect email or password";
export const MSG_DUPLICATE = "An account with this email already exists";

export function signInErrorMessage(error: AuthError): string {
  if (error.code === "invalid_credentials" || /invalid login credentials/i.test(error.message)) {
    return MSG_WRONG_CREDENTIALS;
  }
  if (error.code === "email_not_confirmed") return "Please confirm your email address first — check your inbox.";
  if (error.status === 429) return "Too many attempts. Please wait a moment and try again.";
  return "Couldn't sign in right now. Please try again.";
}

export function signUpErrorMessage(error: AuthError): string {
  if (error.code === "user_already_exists" || error.code === "email_exists" || /already registered/i.test(error.message)) {
    return MSG_DUPLICATE;
  }
  if (error.code === "weak_password") return "That password is too weak or has appeared in a data breach. Choose another.";
  if (error.status === 429) return "Too many attempts. Please wait a moment and try again.";
  return "Couldn't create your account right now. Please try again.";
}
