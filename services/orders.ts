import { getSupabaseClientSafe } from "@/lib/supabase";
import type { Address, Order, OrderItem } from "@/types";

function requireClient() {
  const supabase = getSupabaseClientSafe();
  if (!supabase) {
    throw new Error(
      "Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env (see .env.example)."
    );
  }
  return supabase;
}

export const orderService = {
  async createOrder(params: {
    shippingAddress: Address;
    couponCode?: string | null;
    notes?: string | null;
  }): Promise<{ orderId: string; orderNumber: string }> {
    const supabase = requireClient();

    const { data, error } = await supabase.rpc("shopora_create_order", {
      p_shipping_address: params.shippingAddress,
      p_coupon_code: params.couponCode ?? null,
      p_notes: params.notes ?? null,
    });
    if (error) throw error;
    return { orderId: data as string, orderNumber: data as string };
  },

  async getOrders(userId: string): Promise<Order[]> {
    const supabase = requireClient();
    const { data, error } = await supabase
      .from("orders")
      .select("*, items:order_items(*, product:products(*))")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    if (error) throw error;
    return (data ?? []) as unknown as Order[];
  },

  async getOrderById(orderId: string): Promise<Order | null> {
    const supabase = requireClient();
    const { data, error } = await supabase
      .from("orders")
      .select("*, items:order_items(*, product:products(*))")
      .eq("id", orderId)
      .single();
    if (error) {
      if (error.code === "PGRST116") return null;
      throw error;
    }
    return data as unknown as Order;
  },

  async cancelOrder(orderId: string): Promise<void> {
    const supabase = requireClient();
    const { error } = await supabase.rpc("shopora_cancel_order", {
      p_order_id: orderId,
    });
    if (error) throw error;
  },
};
