import { getSupabaseClientSafe } from "@/lib/supabase";
import type { Category } from "@/types";

function requireClient() {
  const supabase = getSupabaseClientSafe();
  if (!supabase) {
    throw new Error(
      "Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env (see .env.example)."
    );
  }
  return supabase;
}

export const categoryService = {
  async getCategories(): Promise<Category[]> {
    const supabase = requireClient();
    const { data, error } = await supabase
      .from("categories")
      .select("*")
      .eq("is_active", true)
      .order("name", { ascending: true });
    if (error) throw error;
    return (data ?? []) as Category[];
  },

  async getAllCategories(): Promise<Category[]> {
    const supabase = requireClient();
    const { data, error } = await supabase
      .from("categories")
      .select("*")
      .order("name", { ascending: true });
    if (error) throw error;
    return (data ?? []) as Category[];
  },

  async createCategory(payload: {
    name: string;
    slug: string;
    description?: string;
    is_active?: boolean;
  }): Promise<Category> {
    const supabase = requireClient();
    const { data, error } = await supabase
      .from("categories")
      .insert({
        name: payload.name,
        slug: payload.slug,
        description: payload.description ?? null,
        is_active: payload.is_active ?? true,
      })
      .select()
      .single();
    if (error) throw error;
    return data as Category;
  },

  async updateCategory(id: string, payload: Partial<Category>): Promise<Category> {
    const supabase = requireClient();
    const { data, error } = await supabase
      .from("categories")
      .update({
        ...(payload.name !== undefined && { name: payload.name }),
        ...(payload.slug !== undefined && { slug: payload.slug }),
        ...(payload.description !== undefined && { description: payload.description }),
        ...(payload.is_active !== undefined && { is_active: payload.is_active }),
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select()
      .single();
    if (error) throw error;
    return data as Category;
  },

  async deleteCategory(id: string): Promise<void> {
    const supabase = requireClient();
    // Guard: refuse deletion if products still reference the category.
    const { data: products } = await supabase
      .from("products")
      .select("id")
      .eq("category_id", id)
      .limit(1);
    if (products && products.length > 0) {
      throw new Error("Cannot delete category that contains products. Reassign or remove them first.");
    }
    const { error } = await supabase.from("categories").delete().eq("id", id);
    if (error) throw error;
  },
};
