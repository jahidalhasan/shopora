import { getSupabaseClientSafe } from "@/lib/supabase";
import type { AuthUser, Profile } from "@/types";

function requireClient() {
  const supabase = getSupabaseClientSafe();
  if (!supabase) {
    throw new Error(
      "Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env (see .env.example)."
    );
  }
  return supabase;
}

function toAuthUser(profile: Profile): AuthUser {
  return {
    id: profile.id,
    email: profile.email,
    role: profile.role,
    fullName: profile.full_name,
    avatarUrl: profile.avatar_url,
  };
}

export const authService = {
  async register(params: {
    email: string;
    password: string;
    fullName?: string;
  }) {
    const supabase = requireClient();

    const { data, error } = await supabase.auth.signUp({
      email: params.email,
      password: params.password,
      options: {
        data: { full_name: params.fullName ?? null },
      },
    });
    if (error) throw error;
    if (!data.user) throw new Error("Registration failed");

    // Public registration always creates a customer profile; role assignment
    // is restricted to trusted admin processes (never via public registration).
    const { error: insertError } = await supabase.from("profiles").insert({
      id: data.user.id,
      email: data.user.email,
      full_name: params.fullName ?? null,
      role: "customer",
    });
    if (insertError) throw insertError;

    return { user: data.user, session: data.session };
  },

  async login(params: { email: string; password: string }) {
    const supabase = requireClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: params.email,
      password: params.password,
    });
    if (error) throw error;
    return { user: data.user, session: data.session };
  },

  async logout() {
    const supabase = requireClient();
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },

  async getCurrentUser(): Promise<AuthUser | null> {
    const supabase = requireClient();
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) return null;

    const { data: profile, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", session.user.id)
      .single();
    if (error) throw error;
    return toAuthUser(profile);
  },

  async getSession() {
    const supabase = requireClient();
    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    return data;
  },

  async onAuthStateChange(callback: (user: AuthUser | null) => void) {
    const supabase = requireClient();
    const { data: subscription } = supabase.auth.onAuthStateChange(async (_, session) => {
      if (!session?.user) {
        callback(null);
        return;
      }
      try {
        const user = await authService.getCurrentUser();
        callback(user);
      } catch {
        callback(null);
      }
    });
    return subscription;
  },

  async resetPassword(email: string) {
    const supabase = requireClient();
    const redirectTo =
      (import.meta.env.VITE_APP_URL ?? window.location.origin) + "/reset-password";
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo,
    });
    if (error) throw error;
  },

  async updatePassword(password: string) {
    const supabase = requireClient();
    const { error } = await supabase.auth.updateUser({ password });
    if (error) throw error;
  },

  async updateProfile(updates: Partial<Profile>) {
    const supabase = requireClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Not authenticated");

    const { data, error } = await supabase
      .from("profiles")
      .update(updates)
      .eq("id", user.id)
      .select()
      .single();
    if (error) throw error;
    return toAuthUser(data);
  },
};
