import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ProductCard } from "@/components/products/ProductCard";
import { Loader } from "@/components/common/Skeleton";
import { Button } from "@/components/common/Button";
import { productService } from "@/services/products";
import { categoryService } from "@/services/categories";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

function PriceRange({ min, max, onChange }: { min: number; max: number; onChange: (v: [number, number]) => void }) {
  const [values, setValues] = useState([min, max]);
  return (
    <div className="space-y-3">
      <div className="flex justify-between text-xs text-neutral-500 mb-1">
        <span>${min}</span>
        <span>${max}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={1}
        defaultValue={(values[0] + values[1]) / 2}
        className="w-full h-1 bg-neutral-200 rounded-lg appearance-none cursor-pointer accent-primary-600"
        onInput={(e) => setValues([Number(e.target.value), values[1]])}
      />
      <div className="flex gap-2">
        <input className="input w-20 text-sm" type="number" min={min} max={max} />
        <input className="input w-20 text-sm" type="number" min={min} max={max} />
      </div>
      <button
        onClick={() => onChange(values)}
        className="text-xs text-primary-600 hover:underline"
      >
        Apply range
      </button>
    </div>
  );
}

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const category = searchParams.get("category") || "";
  const brand = searchParams.get("brand") || "";
  const minPrice = searchParams.get("minPrice") || "";
  const maxPrice = searchParams.get("maxPrice") || "";
  const sortBy = (searchParams.get("sortBy") as any) || "popularity";
  const page = Number(searchParams.get("page")) || 1;

  const productsQuery = useQuery({
    queryKey: ["products", { category, brand, minPrice, maxPrice, sortBy, page }],
    queryFn: async () => {
      const filters: any = {
        page,
        pageSize: 12,
        sortBy: sortBy === "price" || sortBy === "price-desc" ? "price" : sortBy,
      };
      if (category) filters.category = category;
      if (brand) filters.brand = brand;
      if (minPrice) filters.minPrice = Number(minPrice);
      if (maxPrice) filters.maxPrice = Number(maxPrice);
      return productService.getProducts(filters);
    },
  });

  const cats = categoriesQuery.data ?? [];
  const { data, isPending } = productsQuery;
  const products = data?.data ?? [];
  const totalPages = data?.totalPages ?? 0;

  const brands = Array.from(new Set(products.map((p) => p.brand).filter(Boolean)));

  const updateQuery = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value); else params.delete(key);
    params.set("page", "1");
    setSearchParams(params);
  };

  const categoriesQuery = useQuery({
    queryKey: ["categories"],
    queryFn: async () => categoryService.getCategories(),
  });

  if (isPending) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-grow p-10"><Loader /></main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-grow">
        <div className="px-4 py-6 md:px-8 lg:px-10 max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row gap-6 items-start lg:items-center mb-8">
            <div>
              <h1 className="text-2xl font-bold text-neutral-900">
                {category ? `Category: ${category}` : "All products"}
              </h1>
              <p className="text-neutral-500 text-sm">{products.length} results</p>
            </div>
            <div className="ml-auto flex gap-2">
              <select
                className="input w-48"
                value={sortBy}
                onChange={(e) => updateQuery("sortBy", e.target.value)}
              >
                <option value="popularity">Sort: Popular</option>
                <option value="newest">Sort: Newest</option>
                <option value="price">Sort: Price low → high</option>
                <option value="price-desc">Sort: Price high → low</option>
              </select>
            </div>
          </div>

          <aside className="lg:w-64 lg:flex-shrink-0 mb-6 lg:mb-0">
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-semibold text-neutral-900 mb-3">Categories</h3>
                <div className="space-y-2">
                  {cats.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => updateQuery("category", c.slug)}
                      className={`w-full text-left px-3 py-2 rounded-lg text-sm transition ${category === c.slug ? "bg-primary-50 text-primary-600 font-medium" : "text-neutral-600 hover:bg-neutral-100"}`}
                    >
                      {c.name}
                    </button>
                  ))}
                </div>
              </div>
              {brands.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-neutral-900 mb-3">Brand</h3>
                  <div className="space-y-2">
                    {brands.map((b) => (
                      <button
                        key={b}
                        onClick={() => updateQuery("brand", b)}
                        className={`w-full text-left px-3 py-2 rounded-lg text-sm transition ${brand === b ? "bg-primary-50 text-primary-600 font-medium" : "text-neutral-600 hover:bg-neutral-100"}`}
                      >
                        {b}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <div>
                <h3 className="text-sm font-semibold text-neutral-900 mb-3">Price range</h3>
                <PriceRange
                  min={0}
                  max={1000}
                  onChange={([lo, hi]) => {
                    setPriceRange([lo, hi]);
                    updateQuery("minPrice", String(lo));
                    updateQuery("maxPrice", String(hi));
                  }}
                />
                <button
                  onClick={() => {
                    setPriceRange(null);
                    updateQuery("minPrice", "");
                    updateQuery("maxPrice", "");
                  }}
                  className="text-xs text-primary-600 hover:underline"
                >
                  Clear filter
                </button>
              </div>
            </div>
          </aside>

          <div className="lg:ml-72">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
              {products.map((p) => (
                <ProductCard key={p.id} product={p as any} />
              ))}
              {products.length === 0 && (
                <div className="col-span-full py-12 text-center">
                  <p className="text-neutral-500">No products found.</p>
                </div>
              )}
            </div>

            {totalPages > 1 && (
              <div className="mt-8 flex items-center justify-between">
                <p className="text-sm text-neutral-500">Page {page} of {totalPages}</p>
                <div className="flex gap-1">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page === 1}
                    onClick={() => updateQuery("page", String(page - 1))}
                  >
                    Prev
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page === totalPages}
                    onClick={() => updateQuery("page", String(page + 1))}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
