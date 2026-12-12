import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { LogOut } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/todo/Logo";
import { supabase } from "@/lib/supabase";

export function AppHeader({ email }: { email: string | undefined }) {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [signingOut, setSigningOut] = useState(false);

  async function signOut() {
    if (signingOut) return;
    setSigningOut(true);
    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        toast.error("Couldn't log out. Please try again.");
        return;
      }
      await qc.cancelQueries();
      qc.clear();
      await navigate({ to: "/login", replace: true });
    } catch {
      toast.error("Couldn't log out. Please try again.");
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-10 border-b bg-background/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-2xl items-center justify-between gap-3 px-4">
        <Link to="/lists" className="rounded-md" aria-label="Tickly, all lists">
          <Logo />
        </Link>
        <div className="flex min-w-0 items-center gap-2">
          {email && <span className="hidden truncate text-sm text-muted-foreground sm:inline">{email}</span>}
          <Button variant="outline" className="h-11" disabled={signingOut} onClick={() => void signOut()}>
            <LogOut aria-hidden="true" />
            Log out
          </Button>
        </div>
      </div>
    </header>
  );
}
