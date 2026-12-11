import { createFileRoute, redirect, useRouter } from "@tanstack/react-router";
import { AuthForm, type AuthErrors, type AuthFields } from "@/components/todo/AuthForm";
import { supabase } from "@/lib/supabase";
import { safeRedirect } from "@/lib/validation";
import { submitLogin } from "@/components/todo/auth-actions";

export const Route = createFileRoute("/login")({
  ssr: false,
  validateSearch: (s: Record<string, unknown>): { redirect?: string } => {
    const r = safeRedirect(s["redirect"]);
    return r ? { redirect: r } : {};
  },
  head: () => ({
    meta: [
      { title: "Log in — Tickly" },
      { name: "description", content: "Log in to Tickly, the simple to-do list app." },
      { property: "og:title", content: "Log in — Tickly" },
      { property: "og:description", content: "Log in to Tickly, the simple to-do list app." },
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
    return submitLogin(values, () => router.navigate({ href: target ?? "/lists", replace: true }));
  }
  return <AuthForm mode="login" {...(target ? { redirect: target } : {})} onSubmit={onSubmit} />;
}
