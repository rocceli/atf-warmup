import { createFileRoute, redirect, useRouter } from "@tanstack/react-router";
import { AuthForm, type AuthErrors, type AuthFields } from "@/components/todo/AuthForm";
import { supabase } from "@/lib/supabase";
import { safeRedirect } from "@/lib/validation";
import { submitSignup } from "@/components/todo/auth-actions";

export const Route = createFileRoute("/signup")({
  ssr: false,
  validateSearch: (s: Record<string, unknown>): { redirect?: string } => {
    const r = safeRedirect(s["redirect"]);
    return r ? { redirect: r } : {};
  },
  head: () => ({
    meta: [
      { title: "Sign up — Tickly" },
      { name: "description", content: "Sign up to Tickly, the simple to-do list app." },
      { property: "og:title", content: "Sign up — Tickly" },
      { property: "og:description", content: "Sign up to Tickly, the simple to-do list app." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  beforeLoad: async ({ search }) => {
    const { data } = await supabase.auth.getSession();
    if (data.session) throw redirect({ href: search.redirect ?? "/lists", replace: true });
  },
  component: Page,
});

function Page() {
  const { redirect: target } = Route.useSearch();
  const router = useRouter();
  async function onSubmit(values: AuthFields): Promise<AuthErrors | void> {
    return submitSignup(values, () => router.navigate({ href: target ?? "/lists", replace: true }));
  }
  return <AuthForm mode="signup" {...(target ? { redirect: target } : {})} onSubmit={onSubmit} />;
}
