import { getSupabaseClientSafe } from "@/lib/supabase";
import type { Review } from "@/types";

function requireClient() {
  const supabase = getSupabaseClientSafe();
  if (!supabase) {
    throw new Error(
      "Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env (see .env.example)."
    );
  }
  return supabase;
}

export const reviewService = {
  async getReviews(productId: string): Promise<Review[]> {
    const supabase = requireClient();
    const { data, error } = await supabase
      .from("reviews")
      .select("*, user:profiles(id, full_name, avatar_url, email)")
      .eq("product_id", productId)
      .order("created_at", { ascending: false });
    if (error) throw error;
    return (data ?? []) as unknown as Review[];
  },

  async averageRating(productId: string): Promise<{ average: number; count: number }> {
    const reviews = await this.getReviews(productId);
    if (reviews.length === 0) return { average: 0, count: 0 };
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
    return { average: Math.round((sum / reviews.length) * 10) / 10, count: reviews.length };
  },

  async createReview(params: {
    productId: string;
    rating: number;
    title?: string | null;
    comment?: string | null;
    orderItemId?: string | null;
  }): Promise<Review> {
    const supabase = requireClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Authentication required");

    const { data, error } = await supabase.from("reviews").insert({
      product_id: params.productId,
      user_id: user.id,
      rating: params.rating,
      title: params.title ?? null,
      comment: params.comment ?? null,
      order_item_id: params.orderItemId ?? null,
      is_verified_purchase: false, // set true by server-side policy logic post-purchase verification
    }).select().single();
    if (error) throw error;
    return data as unknown as Review;
  },
};
