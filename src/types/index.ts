export type { Role, OrderStatus, PaymentStatus } from "./database";
export type {
  Profile,
  Category,
  Product,
  ProductImage,
  ProductWithImages,
  CartItem,
  WishlistItem,
  Address,
  Order,
  OrderItem,
  Payment,
  Review,
  Coupon,
  CouponUsage,
  InventoryTransaction,
} from "./database";

export interface PaginationParams {
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortDirection?: "asc" | "desc";
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ApiError extends Error {
  status?: number;
  code?: string;
}

export interface AuthUser {
  id: string;
  email: string;
  role: Role;
  fullName: string | null;
  avatarUrl: string | null;
}

export interface CartStateItem {
  productId: string;
  quantity: number;
}

export interface FilterParams {
  category?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  search?: string;
  sortBy?: "price" | "popularity" | "newest" | "rating";
  sortDirection?: "asc" | "desc";
}
