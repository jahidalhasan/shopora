import { getSupabaseClientSafe } from "@/lib/supabase";
import type {
  Category,
  FilterParams,
  PaginatedResponse,
  Product,
  ProductWithImages,
} from "@/types";

function requireClient() {
  const supabase = getSupabaseClientSafe();
  if (!supabase) {
    throw new Error(
      "Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env (see .env.example)."
    );
  }
  return supabase;
}

const baseSelect = `
  *,
  category:categories(*),
  images:product_images(*)
`;

export const productService = {
  async getProducts(params: FilterParams = {}): Promise<PaginatedResponse<Product>> {
    const supabase = requireClient();
    const page = params.page ?? 1;
    const pageSize = params.pageSize ?? 12;
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    let query = supabase
      .from("products")
      .select(`${baseSelect}, count:over()`, { count: "exact" })
      .eq("is_active", true);

    if (params.category) {
      query = query.eq("category_id", params.category);
    }
    if (params.brand) {
      query = query.eq("brand", params.brand);
    }
    if (params.minPrice != null) {
      query = query.gte("price", params.minPrice);
    }
    if (params.maxPrice != null) {
      query = query.lte("price", params.maxPrice);
    }
    if (params.search) {
      query = query.ilike("name", `%${params.search}%`);
    }

    // Sorting
    if (params.sortBy === "price") {
      query = query.order("price", { ascending: params.sortDirection ?? "asc" });
    } else if (params.sortBy === "newest") {
      query = query.order("created_at", { ascending: false });
    } else if (params.sortBy === "rating") {
      query = query.order("created_at", { ascending: false }); // avg computed on product page
    } else {
      // popularity default
      query = query.order("is_featured", { ascending: false }).order("created_at", { ascending: false });
    }

    query = query.range(from, to);

    const { data, error, count } = await query;
    if (error) throw error;

    return {
      data: (data ?? []) as Product[],
      total: count ?? 0,
      page,
      pageSize,
      totalPages: Math.ceil((count ?? 0) / pageSize),
    };
  },

  async getProductById(id: string): Promise<ProductWithImages | null> {
    const supabase = requireClient();
    const { data, error } = await supabase
      .from("products")
      .select(`${baseSelect}`)
      .eq("id", id)
      .eq("is_active", true)
      .single();
    if (error) {
      if (error.code === "PGRST116") return null;
      throw error;
    }
    return data as ProductWithImages;
  },

  async searchProducts(
    search: string,
    params: FilterParams = {}
  ): Promise<PaginatedResponse<Product>> {
    return this.getProducts({ ...params, search });
  },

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
};
