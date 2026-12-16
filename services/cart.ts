import { getSupabaseClientSafe } from "@/lib/supabase";
import type { CartItem, Product } from "@/types";

function requireClient() {
  const supabase = getSupabaseClientSafe();
  if (!supabase) {
    throw new Error(
      "Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env (see .env.example)."
    );
  }
  return supabase;
}

async function ensureCart(supabase: ReturnType<typeof getSupabaseClientSafe>, userId: string) {
  let { data: cart } = await supabase
    .from("carts")
    .select("id")
    .eq("user_id", userId)
    .maybeSingle();

  if (!cart) {
    const { data: newCart, error } = await supabase
      .from("carts")
      .insert({ user_id: userId })
      .select("id")
      .single();
    if (error) throw error;
    cart = newCart;
  }
  return cart!.id;
}

export const cartService = {
  async getCart(userId: string): Promise<CartItem[]> {
    const supabase = requireClient();
    const cartId = await ensureCart(supabase, userId);

    const { data, error } = await supabase
      .from("cart_items")
      .select("*, product:products(*)")
      .eq("cart_id", cartId)
      .order("created_at", { ascending: true });
    if (error) throw error;
    return (data ?? []) as unknown as CartItem[];
  },

  async addToCart(userId: string, productId: string, quantity = 1): Promise<CartItem[]> {
    const supabase = requireClient();
    const cartId = await ensureCart(supabase, userId);

    const { data: existing } = await supabase
      .from("cart_items")
      .select("quantity")
      .eq("cart_id", cartId)
      .eq("product_id", productId)
      .maybeSingle();

    if (existing) {
      const { error } = await supabase
        .from("cart_items")
        .update({ quantity: (existing as CartItem).quantity + quantity })
        .eq("cart_id", cartId)
        .eq("product_id", productId);
      if (error) throw error;
    } else {
      const { error } = await supabase.from("cart_items").insert({
        cart_id: cartId,
        product_id: productId,
        quantity,
      });
      if (error) throw error;
    }

    return this.getCart(userId);
  },

  async updateCartItem(userId: string, productId: string, quantity: number): Promise<CartItem[]> {
    const supabase = requireClient();
    const cartId = await ensureCart(supabase, userId);

    if (quantity <= 0) {
      await supabase.from("cart_items").delete().eq("cart_id", cartId).eq("product_id", productId);
      return this.getCart(userId);
    }

    const { error } = await supabase
      .from("cart_items")
      .update({ quantity })
      .eq("cart_id", cartId)
      .eq("product_id", productId);
    if (error) throw error;
    return this.getCart(userId);
  },

  async removeCartItem(userId: string, productId: string): Promise<CartItem[]> {
    const supabase = requireClient();
    const { data: cart } = await supabase
      .from("carts")
      .select("id")
      .eq("user_id", userId)
      .maybeSingle();
    if (!cart) return [];

    const { error } = await supabase
      .from("cart_items")
      .delete()
      .eq("cart_id", cart.id)
      .eq("product_id", productId);
    if (error) throw error;
    return this.getCart(userId);
  },

  async clearCart(userId: string): Promise<void> {
    const supabase = requireClient();
    const { data: cart } = await supabase
      .from("carts")
      .select("id")
      .eq("user_id", userId)
      .maybeSingle();
    if (!cart) return;
    const { error } = await supabase.from("cart_items").delete().eq("cart_id", cart.id);
    if (error) throw error;
  },
};
