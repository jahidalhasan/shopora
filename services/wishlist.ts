import { getSupabaseClientSafe } from "@/lib/supabase";

function requireClient() {
  const supabase = getSupabaseClientSafe();
  if (!supabase) {
    throw new Error(
      "Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env (see .env.example)."
    );
  }
  return supabase;
}

async function ensureWishlist(supabase: ReturnType<typeof getSupabaseClientSafe>, userId: string) {
  let { data: wishlist } = await supabase
    .from("wishlists")
    .select("id")
    .eq("user_id", userId)
    .maybeSingle();

  if (!wishlist) {
    const { data: newWishlist, error } = await supabase
      .from("wishlists")
      .insert({ user_id: userId })
      .select("id")
      .single();
    if (error) throw error;
    wishlist = newWishlist;
  }
  return wishlist!.id;
}

export const wishlistService = {
  async getWishlist(userId: string): Promise<string[]> {
    const supabase = requireClient();
    const wishlistId = await ensureWishlist(supabase, userId);

    const { data, error } = await supabase
      .from("wishlist_items")
      .select("product_id")
      .eq("wishlist_id", wishlistId);
    if (error) throw error;
    return (data ?? []).map((row) => row.product_id);
  },

  async isInWishlist(userId: string, productId: string): Promise<boolean> {
    const supabase = requireClient();
    const wishlistId = await ensureWishlist(supabase, userId);

    const { data } = await supabase
      .from("wishlist_items")
      .select("id")
      .eq("wishlist_id", wishlistId)
      .eq("product_id", productId)
      .maybeSingle();
    return !!data;
  },

  async addToWishlist(userId: string, productId: string): Promise<void> {
    const supabase = requireClient();
    const wishlistId = await ensureWishlist(supabase, userId);

    const { error } = await supabase.from("wishlist_items").insert({
      wishlist_id: wishlistId,
      product_id: productId,
    });
    if (error) throw error;
  },

  async removeFromWishlist(userId: string, productId: string): Promise<void> {
    const supabase = requireClient();
    const { data: wishlist } = await supabase
      .from("wishlists")
      .select("id")
      .eq("user_id", userId)
      .maybeSingle();
    if (!wishlist) return;

    const { error } = await supabase
      .from("wishlist_items")
      .delete()
      .eq("wishlist_id", wishlist.id)
      .eq("product_id", productId);
    if (error) throw error;
  },

  async getWishlistProducts(userId: string): Promise<{ id: string; name: string; brand: string | null; price: number; discount_price: number | null; stock: number; images: any[] }[]> {
    const supabase = requireClient();
    const wishlistId = await ensureWishlist(supabase, userId);

    const { data, error } = await supabase
      .from("wishlist_items")
      .select("product:products(*, images:product_images(*))")
      .eq("wishlist_id", wishlistId)
      .order("created_at", { ascending: false });
    if (error) throw error;

    return (data ?? []).map((row: any) => ({
      ...row.product,
      images: row.product?.images ?? [],
    }));
  },
};
