import { useEffect, useState, Suspense, lazy } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";

const Home = lazy(() => import("@/pages/public/Home"));
const Shop = lazy(() => import("@/pages/public/Shop"));
const ProductDetail = lazy(() => import("@/pages/public/ProductDetail"));
const Search = lazy(() => import("@/pages/public/Search"));
const About = lazy(() => import("@/pages/public/About"));
const Contact = lazy(() => import("@/pages/public/Contact"));

const Login = lazy(() => import("@/pages/auth/Login"));
const Register = lazy(() => import("@/pages/auth/Register"));
const ForgotPassword = lazy(() => import("@/pages/auth/ForgotPassword"));
const ResetPassword = lazy(() => import("@/pages/auth/ResetPassword"));

const Account = lazy(() => import("@/pages/customer/Account"));
const ProfilePage = lazy(() => import("@/pages/customer/Profile"));
const Addresses = lazy(() => import("@/pages/customer/Addresses"));
const Wishlist = lazy(() => import("@/pages/customer/Wishlist"));
const Cart = lazy(() => import("@/pages/customer/Cart"));
const Checkout = lazy(() => import("@/pages/customer/Checkout"));
const Orders = lazy(() => import("@/pages/customer/Orders"));
const OrderDetail = lazy(() => import("@/pages/customer/OrderDetail"));
const OrderTracking = lazy(() => import("@/pages/customer/OrderTracking"));

const AdminDashboard = lazy(() => import("@/pages/admin/Dashboard"));
const AdminProducts = lazy(() => import("@/pages/admin/Products"));
const AdminProductForm = lazy(() => import("@/pages/admin/ProductForm"));
const AdminCategories = lazy(() => import("@/pages/admin/Categories"));
const AdminOrders = lazy(() => import("@/pages/admin/Orders"));
const AdminOrderDetail = lazy(() => import("@/pages/admin/OrderDetail"));
const AdminCustomers = lazy(() => import("@/pages/admin/Customers"));
const AdminInventory = lazy(() => import("@/pages/admin/Inventory"));
const AdminCoupons = lazy(() => import("@/pages/admin/Coupons"));
const AdminSettings = lazy(() => import("@/pages/admin/Settings"));

const NotFound = lazy(() => import("@/pages/public/NotFound"));
const Unauthorized = lazy(() => import("@/pages/public/Unauthorized"));

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function RequireAdmin({ children }: { children: React.ReactNode }) {
  const { user, loading, isAdmin } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (!isAdmin) return <Navigate to="/unauthorized" replace />;
  return <>{children}</>;
}

export default function App() {
  const [supabaseConfigured, setSupabaseConfigured] = useState<boolean | null>(null);
  const supabaseConfiguredRef = useRef<boolean | null>(null);

  useEffect(() => {
    const url = import.meta.env.VITE_SUPABASE_URL;
    const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
    supabaseConfiguredRef.current =
      Boolean(url) && Boolean(key) && String(url).includes("supabase");
    setSupabaseConfigured(supabaseConfiguredRef.current);
  }, []);

  if (supabaseConfigured === false) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-100 p-6">
        <div className="max-w-md bg-white rounded-xl border border-neutral-200 p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-neutral-900 mb-2">
            Supabase not configured
          </h2>
          <p className="text-sm text-neutral-600 mb-4">
            Create a <code className="font-mono text-xs">.env</code> file from{" "}
            <code className="font-mono text-xs">.env.example</code> with your
            Supabase URL and anon key, then restart the dev server.
          </p>
          <a href="/.env.example" className="text-primary-600 underline text-sm">
            See .env.example
          </a>
        </div>
      </div>
    );
  }

  return (
    <Suspense fallback={null}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/shop/:category" element={<Shop />} />
        <Route path="/product/:id" element={<ProductDetail />} />
        <Route path="/search" element={<Search />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        <Route element={<RequireAuth />}>
          <Route path="/account" element={<Account />} />
          <Route path="/account/profile" element={<ProfilePage />} />
          <Route path="/account/addresses" element={<Addresses />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/orders/:id" element={<OrderDetail />} />
          <Route path="/orders/:id/tracking" element={<OrderTracking />} />
        </Route>

        <Route element={<RequireAdmin />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/products" element={<AdminProducts />} />
          <Route path="/admin/products/new" element={<AdminProductForm />} />
          <Route path="/admin/products/:id/edit" element={<AdminProductForm />} />
          <Route path="/admin/categories" element={<AdminCategories />} />
          <Route path="/admin/orders" element={<AdminOrders />} />
          <Route path="/admin/orders/:id" element={<AdminOrderDetail />} />
          <Route path="/admin/customers" element={<AdminCustomers />} />
          <Route path="/admin/inventory" element={<AdminInventory />} />
          <Route path="/admin/coupons" element={<AdminCoupons />} />
          <Route path="/admin/settings" element={<AdminSettings />} />
        </Route>

        <Route path="/unauthorized" element={<Unauthorized />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}
