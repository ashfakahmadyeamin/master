"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

// Auth guard for admin pages — redirects to sign-in if not authenticated,
// shows access denied if not admin/staff role.
export function AdminGuard({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (mounted && status === "unauthenticated") {
      router.push("/signin?callbackUrl=/admin");
    }
  }, [mounted, status, router]);

  if (!mounted || status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-secondary border-t-transparent" />
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
            Loading dashboard...
          </p>
        </div>
      </div>
    );
  }

  if (status === "unauthenticated") {
    return null;
  }

  const role = (session?.user as { role?: string })?.role ?? "customer";
  if (role !== "admin" && role !== "staff") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-6">
        <div className="text-center">
          <h1 className="font-display text-2xl font-bold text-primary">Access Denied</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            You need admin or staff privileges to access this area.
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
