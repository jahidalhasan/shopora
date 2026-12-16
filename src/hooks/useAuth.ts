import { useEffect, useState } from "react";
import { authService } from "@/services/auth";
import type { AuthUser } from "@/types";

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const init = async () => {
      try {
        setUser(await authService.getCurrentUser());
      } catch {
        setUser(null);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    init();

    const { subscription } = authService.onAuthStateChange((u) => {
      if (mounted) {
        setUser(u);
        setLoading(false);
      }
    });

    return () => {
      mounted = false;
      subscription?.unsubscribe();
    };
  }, []);

  return {
    user,
    loading,
    isAuthenticated: !!user,
    isAdmin: user?.role === "admin",
  };
}
