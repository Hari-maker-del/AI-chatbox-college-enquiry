import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useOnyxTheme } from "@/hooks/useOnyxTheme";

/**
 * Frontend route guard. This is a UX convenience only: the real security
 * boundary is the Edge Function's JWT verification and database RLS.
 */
export default function RequireAuth({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth();
  const location = useLocation();
  useOnyxTheme();

  if (isLoading) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-background" role="status" aria-live="polite">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-muted-foreground/30 border-t-primary" />
        <span className="sr-only">Checking your session…</span>
      </div>
    );
  }

  if (!user) {
    const redirect = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/auth?redirect=${redirect}`} replace />;
  }

  return <>{children}</>;
}
