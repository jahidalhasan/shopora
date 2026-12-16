import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Mail, TrendingUp, Sparkles, Tag } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ProductCard } from "@/components/products/ProductCard";
import { Loader } from "@/components/common/Skeleton";
import { Button, LinkButton } from "@/components/common/Button";
import { productService } from "@/services/products";
import { categoryService } from "@/services/categories";
import { toast } from "react-hot-toast";

function SectionTitle({ title, icon, href }: { title: string; icon: React.ReactNode; href?: string }) {
  return (
    <div className="flex items-center justify-between mb-6">
      <div className="flex items-center gap-2">
        {icon}
        <h2 className="text-xl font-semibold text-neutral-900">{title}</h2>
      </div>
      {href && (
        <Link to={href} className="text-sm text-primary-600 hover:underline flex items-center gap-1">
          View all <ArrowRight size={14} />
        </Link>
      )}
    </div>
  );
}

export default function Home() {
  const [newsletter, setNewsletter] = useState("");
  const [subscribing, setSubscribing] = useState(false);

  const featuredQuery = useQuery({
    queryKey: ["products", { sortBy: "popularity", page: 1, pageSize: 8 }],
    queryFn: async () => {
      const { data } = await productService.getProducts({
        sortBy: "popularity",
        page: 1,
        pageSize: 8,
      });
      return data;
    },
  });

  const categoriesQuery = useQuery({
    queryKey: ["categories"],
    queryFn: async () => categoryService.getCategories(),
  });

  const newArrivalsQuery = useQuery({
    queryKey: ["products", { sortBy: "newest", page: 1, pageSize: 8 }],
    queryFn: async () => {
      const { data } = await productService.getProducts({
        sortBy: "newest",
        page: 1,
        pageSize: 8,
      });
      return data;
    },
  });

  const offersQuery = useQuery({
    queryKey: ["products", { offers: true, page: 1, pageSize: 8 }],
    queryFn: async () => {
      const { data } = await productService.getProducts({ page: 1, pageSize: 40 });
      return (data ?? []).filter((p) => p.discount_price != null);
    },
  });

  const categories = categoriesQuery.data ?? [];
  const featured = featuredQuery.data ?? [];
  const newArrivals = newArrivalsQuery.data ?? [];
  const offers = offersQuery.data ?? [];

  const loading = featuredQuery.isPending || newArrivalsQuery.isPending || offersQuery.isPending || categoriesQuery.isPending;

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubscribing(true);
    toast.success("Thanks for subscribing!", { duration: 2500 });
    setSubscribing(false);
    setNewsletter("");
  };

      return data;
    },
  });

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-grow">
        {/* Hero */}
        <div className="relative bg-primary-900 overflow-hidden">
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1600&q=80')] bg-cover bg-center opacity-40" />
          <div className="relative px-4 py-12 md:px-8 lg:px-10 md:py-20 text-center max-w-4xl mx-auto">
            <span className="inline-block px-3 py-1 rounded-full bg-primary-500/20 text-primary-200 text-xs font-medium uppercase tracking-wider mb-4">
              New season live
            </span>
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 tracking-tight">
              Premium essentials for every day
            </h1>
            <p className="text-primary-100/90 text-lg md:text-xl mb-8 max-w-2xl mx-auto">
              Discover curated collections, honest prices, and delivery you can rely on.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link to="/shop" className="btn-primary px-8 py-3 text-base font-medium rounded-lg">
                Shop now <ArrowRight size={18} className="inline ml-2" />
              </Link>
              <LinkButton variant="outline" size="lg" to="/shop?sortBy=newest">
                New arrivals
              </LinkButton>
            </div>
          </div>
        </div>

        {/* Featured categories */}
        <div className="px-4 py-10 md:px-8 lg:px-10">
          <SectionTitle title="Shop by category" icon={<Sparkles size={20} />} href="/shop" />
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {categories.slice(0, 8).map((cat) => (
              <Link
                key={cat.id}
                to={`/shop/${cat.slug}`}
                className="group block aspect-[10/9] rounded-xl border border-neutral-200 bg-white overflow-hidden hover:shadow-md transition-shadow"
              >
                {cat.image_url ? (
                  <img
                    src={cat.image_url}
                    alt={cat.name}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                ) : (
                  <div className="h-full w-full flex items-center justify-center bg-neutral-100 text-neutral-400">
                    <Skeleton width={40} height={40} className="rounded-full" />
                  </div>
                )}
                <span className="mt-2 block text-sm font-medium text-neutral-900 text-center">{cat.name}</span>
              </Link>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="p-12"><Loader /></div>
        ) : (
          <>
            {/* Trending */}
            <div className="px-4 py-10 md:px-8 lg:px-10">
              <SectionTitle title="Trending now" icon={<TrendingUp size={20} />} href="/shop?sortBy=popularity" />
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
                {featured.map((p) => (
                  <ProductCard key={p.id} product={p as any} />
                ))}
              </div>
            </div>

            {/* New arrivals */}
            <div className="px-4 py-10 md:px-8 lg:px-10">
              <SectionTitle title="New arrivals" icon={<Sparkles size={20} />} href="/shop?sortBy=newest" />
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
                {newArrivals.map((p) => (
                  <ProductCard key={p.id} product={p as any} />
                ))}
              </div>
            </div>

            {/* Special offers */}
            {offers.length > 0 && (
              <div className="px-4 py-10 md:px-8 lg:px-10 bg-neutral-50">
                <SectionTitle title="Special offers" icon={<Tag size={20} />} href="/shop" />
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
                  {offers.slice(0, 8).map((p) => (
                    <ProductCard key={p.id} product={p as any} />
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {/* Newsletter */}
      <div className="bg-neutral-900 py-12">
        <div className="max-w-2xl mx-auto px-4 text-center">
          <h2 className="text-2xl font-bold text-white mb-3">Join the Shopora newsletter</h2>
          <p className="text-neutral-400 mb-6">New arrivals, offers, and stories. No spam.</p>
          <form onSubmit={handleNewsletter} className="flex flex-col sm:flex-row gap-3 justify-center">
            <input
              className="input w-full sm:w-80"
              placeholder="email@example.com"
              value={newsletter}
              onChange={(e) => setNewsletter(e.target.value)}
              disabled={subscribing}
            />
            <Button
              type="submit"
              disabled={subscribing}
              className="w-full sm:w-auto"
            >
              {subscribing ? <Loader width={18} height={18} className="mr-2" /> : <Mail size={18} className="mr-2" />}
              {subscribing ? "Subscribing…" : "Subscribe"}
            </Button>
          </form>
        </div>
      </div>

      <Footer />
    </div>
  );
}
