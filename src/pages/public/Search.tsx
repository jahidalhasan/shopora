import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ProductCard } from "@/components/products/ProductCard";
import { Loader } from "@/components/common/Skeleton";
import { Button } from "@/components/common/Button";
import { Input } from "@/components/common/Input";
import { productService } from "@/services/products";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

const SEARCH_DEBOUNCE_MS = 400;

export default function Search() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [debouncedQuery, setDebouncedQuery] = useState(query);

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      setDebouncedQuery(query);
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(debounceTimer);
  }, [query]);

  const productsQuery = useQuery({
    queryKey: ["products", "search", debouncedQuery],
    queryFn: async () => {
      const { data } = await productService.getProducts({
        search: debouncedQuery || undefined,
        page: 1,
        pageSize: 24,
        sortBy: "newest",
      });
      return data;
    },
    enabled: debouncedQuery.length > 0,
  });

  const suggestionsQuery = useQuery({
    queryKey: ["products", "suggestions", query],
    queryFn: async () => {
      if (query.length < 2) return [];
      const { data } = await productService.getProducts({
        search: query,
        page: 1,
        pageSize: 6,
      });
      return data;
    },
    enabled: query.length >= 2,
  });

  const products = productsQuery.data?.data ?? [];
  const suggestions = suggestionsQuery.data ?? [];
  const isLoading = productsQuery.isPending || suggestionsQuery.isPending;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams(searchParams.toString());
    if (query) params.set("q", query); else params.delete("q");
    params.set("page", "1");
    setSearchParams(params);
  };

  if (isLoading) {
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
        <div className="px-4 py-6 md:px-8 lg:px-10 max-w-5xl mx-auto">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-neutral-900 mb-2">Search results</h1>
            <p className="text-neutral-500">
              {debouncedQuery ? `Results for "${debouncedQuery}"` : "Search for products"}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="relative mb-8">
            <Input
              id="search-input"
              placeholder="Search products…"
              value={query}
              onChange={handleInputChange}
              className="pl-10"
            />
            <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2">
              <Button variant="outline" size="sm" asChild>
                <span>Search</span>
              </Button>
            </button>
          </form>

          {debouncedQuery && products.length === 0 && (
            <div className="text-center py-16">
              <p className="text-neutral-500">No products found matching "{debouncedQuery}".</p>
            </div>
          )}

          {!debouncedQuery && suggestions.length === 0 && (
            <div className="text-center py-16 text-neutral-500">
              Start typing to search products.
            </div>
          )}

          {(debouncedQuery || query.length >= 2) && (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
              {(debouncedQuery ? products : suggestions).map((p) => (
                <ProductCard key={p.id} product={p as any} />
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}