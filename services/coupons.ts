import { getSupabaseClientSafe } from "@/lib/supabase";
import type { Coupon } from "@/types";

function requireClient() {
  const supabase = getSupabaseClientSafe();
  if (!supabase) {
    throw new Error(
      "Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env (see .env.example)."
    );
  }
  return supabase;
}

export const couponService = {
  async validate(code: string, orderTotal: number): Promise<{
    valid: boolean;
    discount: number;
    message: string;
  }> {
    const supabase = requireClient();
    const { data, error } = await supabase.rpc("shopora_validate_coupon", {
      p_code: code,
      p_order_total: orderTotal,
    });
    if (error) throw error;
    return data as { valid: boolean; discount: number; message: string };
  },

  async getCoupons(): Promise<Coupon[]> {
    const supabase = requireClient();
    const { data, error } = await supabase
      .from("coupons")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return (data ?? []) as Coupon[];
  },

  async createCoupon(payload: Omit<Coupon, "id" | "used_count" | "created_at" | "updated_at">): Promise<Coupon> {
    const supabase = requireClient();
    const { data, error } = await supabase
      .from("coupons")
      .insert({
        code: payload.code,
        type: payload.type,
        value: payload.value,
        min_order_value: payload.min_order_value,
        max_discount: payload.max_discount ?? null,
        usage_limit: payload.usage_limit ?? null,
        expires_at: payload.expires_at ?? null,
        is_active: payload.is_active,
      })
      .select()
      .single();
    if (error) throw error;
    return data as Coupon;
  },

  async updateCoupon(id: string, payload: Partial<Coupon>): Promise<Coupon> {
    const supabase = requireClient();
    const { data, error } = await supabase
      .from("coupons")
      .update({
        ...(payload.code !== undefined && { code: payload.code }),
        ...(payload.type !== undefined && { type: payload.type }),
        ...(payload.value !== undefined && { value: payload.value }),
        ...(payload.min_order_value !== undefined && { min_order_value: payload.min_order_value }),
        ...(payload.max_discount !== undefined && { max_discount: payload.max_discount }),
        ...(payload.usage_limit !== undefined && { usage_limit: payload.usage_limit }),
        ...(payload.expires_at !== undefined && { expires_at: payload.expires_at }),
        ...(payload.is_active !== undefined && { is_active: payload.is_active }),
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select()
      .single();
    if (error) throw error;
    return data as Coupon;
  },

  async deleteCoupon(id: string): Promise<void> {
    const supabase = requireClient();
    const { error } = await supabase.from("coupons").delete().eq("id", id);
    if (error) throw error;
  },
};
