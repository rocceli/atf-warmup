import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { AppHeader } from "@/components/todo/AppHeader";
import { Skeleton } from "@/components/ui/skeleton";
import { supabase } from "@/lib/supabase";

export const Route = createFileRoute("/_authenticated")({
  // The session lives in browser storage, so the gate runs only in the browser.
  ssr: false,
  pendingMs: 0,
  beforeLoad: async ({ location }) => {
    const { data } = await supabase.auth.getSession();
    if (!data.session) {
      throw redirect({ to: "/login", search: { redirect: location.href }, replace: true });
    }
    return { email: data.session.user.email };
  },
  pendingComponent: SessionLoading,
  component: AuthenticatedLayout,
});

function SessionLoading() {
  return (
    <div className="min-h-screen bg-background" aria-busy="true" aria-label="Restoring your session">
      <div className="mx-auto flex h-16 max-w-2xl items-center justify-between px-4">
        <Skeleton className="h-7 w-24" />
        <Skeleton className="h-11 w-24" />
      </div>
      <div className="mx-auto max-w-2xl space-y-3 px-4 pt-8">
        <Skeleton className="h-9 w-40" />
        <Skeleton className="h-14 w-full" />
        <Skeleton className="h-14 w-full" />
      </div>
    </div>
  );
}

function AuthenticatedLayout() {
  const { email } = Route.useRouteContext();
  return (
    <div className="min-h-screen bg-background">
      <AppHeader email={email} />
      <main className="mx-auto max-w-2xl px-4 pb-16 pt-8">
        <Outlet />
      </main>
    </div>
  );
}
