import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { LogOut } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/todo/Logo";
import { supabase } from "@/lib/supabase";

export function AppHeader({ email }: { email: string | undefined }) {
  const qc = useQueryClient();
  const navigate = useNavigate();

  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    const { error } = await supabase.auth.signOut();
    if (error) toast.error("Couldn't log out cleanly, but your session was cleared on this device.");
    await navigate({ to: "/login", replace: true });
  }

  return (
    <header className="sticky top-0 z-10 border-b bg-background/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-2xl items-center justify-between gap-3 px-4">
        <Link to="/lists" className="rounded-md" aria-label="Tickly, all lists">
          <Logo />
        </Link>
        <div className="flex min-w-0 items-center gap-2">
          {email && <span className="hidden truncate text-sm text-muted-foreground sm:inline">{email}</span>}
          <Button variant="outline" className="h-11" onClick={() => void signOut()}>
            <LogOut aria-hidden="true" />
            Log out
          </Button>
        </div>
      </div>
    </header>
  );
}
