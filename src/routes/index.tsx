import { createFileRoute, redirect } from "@tanstack/react-router";
import { supabase } from "@/lib/supabase";

export const Route = createFileRoute("/")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Tickly — Simple to-do lists" },
      { name: "description", content: "Clean, private to-do lists. Sign up, make a list, tick things off." },
      { property: "og:title", content: "Tickly — Simple to-do lists" },
      { property: "og:description", content: "Clean, private to-do lists. Sign up, make a list, tick things off." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  beforeLoad: async () => {
    const { data } = await supabase.auth.getSession();
    throw redirect({ to: data.session ? "/lists" : "/login", replace: true });
  },
  component: () => null,
});
