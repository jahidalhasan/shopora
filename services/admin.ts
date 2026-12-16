import { getSupabaseClientSafe } from "@/lib/supabase";
import type { Category, Coupon, Order, Product } from "@/types";

function requireClient() {
  const supabase = getSupabaseClientSafe();
  if (!supabase) {
    throw new Error(
      "Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env (see .env.example)."
    );
  }
  return supabase;
}

export const adminService = {
  async getDashboardStats(): Promise<{
    totalRevenue: number;
    totalOrders: number;
    totalCustomers: number;
    totalProducts: number;
    pendingOrders: number;
    lowStockProducts: number;
  }> {
    const supabase = requireClient();

    const [ordersRes, customersRes, productsRes, pendingRes, lowStockRes] =
      await Promise.all([
        supabase.from("orders").select("total, payment_status, status"),
        supabase.from("profiles").select("id", { count: "exact", head: true }),
        supabase.from("products").select("id", { count: "exact", head: true }),
        supabase.from("orders").select("id", { count: "exact", head: true }).eq("status", "pending"),
        supabase.from("products").select("id", { count: "exact", head: true }).lte("stock", 10).eq("is_active", true),
      ]);

    if (ordersRes.error) throw ordersRes.error;
    if (customersRes.error) throw customersRes.error;
    if (productsRes.error) throw productsRes.error;
    if (pendingRes.error) throw pendingRes.error;
    if (lowStockRes.error) throw lowStockRes.error;

    const orders = ordersRes.data ?? [];
    const totalRevenue = orders
      .filter((o) => o.payment_status === "paid" && o.status !== "cancelled")
      .reduce((sum, o) => sum + Number(o.total), 0);

    return {
      totalRevenue,
      totalOrders: orders.length,
      totalCustomers: customersRes.count ?? 0,
      totalProducts: productsRes.count ?? 0,
      pendingOrders: pendingRes.count ?? 0,
      lowStockProducts: lowStockRes.count ?? 0,
    };
  },

  async getSalesAnalytics(range: "7d" | "30d" | "90d" | "all" = "30d"): Promise<{
    daily: { date: string; revenue: number; orders: number }[];
    byStatus: { status: string; count: number }[];
    topProducts: { productId: string; name: string; quantity: number; revenue: number }[];
  }> {
    const supabase = requireClient();
    const now = new Date();
    let start = new Date(0);
    if (range === "7d") start = new Date(now.getTime() - 6 * 24 * 60 * 60 * 1000);
    if (range === "30d") start = new Date(now.getTime() - 29 * 24 * 60 * 60 * 1000);
    if (range === "90d") start = new Date(now.getTime() - 89 * 24 * 60 * 60 * 1000);

    const { data: orders, error: ordersError } = await supabase
      .from("orders")
      .select("*, items:order_items(*, product:products(name))")
      .eq("payment_status", "paid")
      .neq("status", "cancelled")
      .gte("created_at", start.toISOString());
    if (ordersError) throw ordersError;

    const byStatusMap = new Map<string, number>();
    const dailyMap = new Map<string, { revenue: number; orders: number }>();
    const productMap = new Map<string, { name: string; quantity: number; revenue: number }>();

    for (const order of orders ?? []) {
      const date = new Date(order.created_at).toISOString().slice(0, 10);
      const day = dailyMap.get(date) || { revenue: 0, orders: 0 };
      if (order.payment_status === "paid") {
        day.revenue += Number(order.total);
      }
      day.orders += 1;
      dailyMap.set(date, day);

      byStatusMap.set(order.status, (byStatusMap.get(order.status) || 0) + 1);

      for (const item of order.items ?? []) {
        const prod = productMap.get(item.product_id) || {
          name: (item.product as any)?.name ?? "Product",
          quantity: 0,
          revenue: 0,
        };
        prod.quantity += item.quantity;
        prod.revenue += Number(item.price ?? 0) * item.quantity;
        productMap.set(item.product_id, prod);
      }
    }

    const daily = Array.from(dailyMap.entries())
      .map(([date, v]) => ({ date, revenue: v.revenue, orders: v.orders }))
      .sort((a, b) => a.date.localeCompare(b.date));

    const byStatus = Array.from(byStatusMap.entries()).map(([status, count]) => ({ status, count }));

    const topProducts = Array.from(productMap.entries())
      .map(([productId, v]) => ({ productId, ...v }))
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 10);

    return { daily, byStatus, topProducts };
  },
};
  async getCustomers(): Promise<{
    id: string;
    email: string;
    fullName: string | null;
    role: string;
    orderCount: number;
    totalSpent: number;
    createdAt: string;
  }[]> {
    const supabase = requireClient();
    const { data: profiles, error } = await supabase
      .from("profiles")
      .select("id, email, full_name, role, created_at")
      .eq("role", "customer")
      .order("created_at", { ascending: false });
    if (error) throw error;

    const { data: orders, error: ordersError } = await supabase
      .from("orders")
      .select("user_id, total, payment_status");
    if (ordersError) throw ordersError;

    const stats = new Map<string, { orderCount: number; totalSpent: number }>();
    for (const order of orders ?? []) {
      if (order.payment_status !== "paid") continue;
      const s = stats.get(order.user_id) || { orderCount: 0, totalSpent: 0 };
      s.orderCount += 1;
      s.totalSpent += Number(order.total);
      stats.set(order.user_id, s);
    }

    return (profiles ?? []).map((p) => {
      const s = stats.get(p.id) || { orderCount: 0, totalSpent: 0 };
      return {
        id: p.id,
        email: p.email,
        fullName: p.full_name,
        role: p.role,
        orderCount: s.orderCount,
        totalSpent: s.totalSpent,
        createdAt: p.created_at,
      };
    });
  },

  async getInventory(): Promise<{
    productId: string;
    name: string;
    sku: string | null;
    stock: number;
    price: number;
    status: "in-stock" | "low-stock" | "out-of-stock";
  }[]> {
    const supabase = requireClient();
    const { data, error } = await supabase
      .from("products")
      .select("id, name, stock, price, is_active")
      .order("stock", { ascending: true });
    if (error) throw error;

    return (data ?? []).map((p) => {
      let status: "in-stock" | "low-stock" | "out-of-stock" = "in-stock";
      if (p.stock === 0) status = "out-of-stock";
      else if (p.stock <= 10) status = "low-stock";
      return {
        productId: p.id,
        name: p.name,
        sku: null,
        stock: p.stock,
        price: Number(p.price),
        status,
      };
    });
  },

  async updateOrderStatus(orderId: string, status: OrderStatus): Promise<Order> {
    const supabase = requireClient();
    const { error } = await supabase.rpc("shopora_update_order_status", {
      p_order_id: orderId,
      p_status: status,
    });
    if (error) throw error;
    const order = await supabase.from("orders").select("*").eq("id", orderId).single();
    if (order.error) throw order.error;
    return order.data as unknown as Order;
  },

  async adjustInventory(productId: string, quantity: number, type: "restock" | "adjustment", reference?: string): Promise<void> {
    const supabase = requireClient();
    const { error } = await supabase.rpc("shopora_adjust_inventory", {
      p_product_id: productId,
      p_quantity: quantity,
      p_type: type,
      p_reference_type: reference ? "manual" : null,
      p_reference_id: reference ?? null,
    });
    if (error) throw error;
  },

  async getProducts(): Promise<Product[]> {
    const supabase = requireClient();
    const { data, error } = await supabase.from("products").select("*").order("created_at", { ascending: false });
    if (error) throw error;
    return (data ?? []) as Product[];
  },

  async createProduct(payload: Omit<Product, "id" | "created_at" | "updated_at">): Promise<Product> {
    const supabase = requireClient();
    const { data, error } = await supabase.from("products").insert(payload).select().single();
    if (error) throw error;
    return data as Product;
  },

  async updateProduct(id: string, payload: Partial<Product>): Promise<Product> {
    const supabase = requireClient();
    const { data, error } = await supabase
      .from("products")
      .update({ ...payload, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .single();
    if (error) throw error;
    return data as Product;
  },

  async deleteProduct(id: string): Promise<void> {
    const supabase = requireClient();
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) throw error;
  },

  async getCategories(): Promise<Category[]> {
    const supabase = requireClient();
    const { data, error } = await supabase.from("categories").select("*").order("name", { ascending: true });
    if (error) throw error;
    return (data ?? []) as Category[];
  },

  async getCoupons(): Promise<Coupon[]> {
    const supabase = requireClient();
    const { data, error } = await supabase.from("coupons").select("*").order("created_at", { ascending: false });
    if (error) throw error;
    return (data ?? []) as Coupon[];
  },

  async getOrders(): Promise<Order[]> {
    const supabase = requireClient();
    const { data, error } = await supabase
      .from("orders")
      .select("*, items:order_items(*, product:products(*))")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return (data ?? []) as unknown as Order[];
  },
};

type OrderStatus = "pending" | "confirmed" | "processing" | "shipped" | "delivered" | "cancelled";

