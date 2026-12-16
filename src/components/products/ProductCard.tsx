import { useState } from "react";
import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import { useCartStore } from "@/stores/cart";
import { toast } from "react-hot-toast";
import { Button } from "@/components/common/Button";
import { Card, Badge } from "@/components/common/Card";
import { Skeleton } from "@/components/common/Skeleton";
import type { ProductWithImages } from "@/types";

interface ProductCardProps {
  product: ProductWithImages;
  showActions?: boolean;
}

export function ProductCard({ product, showActions = true }: ProductCardProps) {
  const { addItem } = useCartStore();
  const [added, setAdded] = useState(false);
  const primaryImage = product.images?.[0];
  const displayPrice = product.discount_price ?? product.price;

  const handleAdd = () => {
    addItem(product.id, 1);
    setAdded(true);
    toast.success("Added to cart", {
      icon: "🛒",
      duration: 2000,
    });
    setTimeout(() => setAdded(false), 1200);
  };

  return (
    <Card>
      <div className="relative overflow-hidden group aspect-[4/5] bg-neutral-100">
        {primaryImage ? (
          <img
            src={primaryImage.url}
            alt={primaryImage.alt_text ?? product.name}
            className="h-full w-full object-cover transition-transform group-hover:scale-105 duration-300"
            loading="lazy"
          />
        ) : (
          <div className="h-full w-full flex items-center justify-center text-neutral-400">
            <Skeleton width={60} height={60} className="rounded-full" />
          </div>
        )}
        {product.discount_price && (
          <Badge variant="error" className="absolute left-3 top-3 z-10">
            -{Math.round(((product.price - product.discount_price) / product.price) * 100)}%
          </Badge>
        )}
        {product.is_featured && (
          <Badge variant="primary" className="absolute right-3 top-3 z-10">
            Featured
          </Badge>
        )}
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center z-20">
            <span className="text-white font-medium">Out of stock</span>
          </div>
        )}
      </div>

      <div className="p-4">
        <Link to={`/product/${product.id}`} className="block">
          <h3 className="font-semibold text-neutral-900 leading-snug mb-1 line-clamp-2 group-hover:text-primary-600">
            {product.name}
          </h3>
          <p className="text-xs text-neutral-500 mb-2">{product.brand ?? ""}</p>
        </Link>
        <div className="flex items-baseline gap-2 mb-3">
          <span className="font-bold text-neutral-900">${displayPrice.toFixed(2)}</span>
          {product.discount_price && (
            <span className="text-sm text-neutral-400 line-through">${product.price.toFixed(2)}</span>
          )}
        </div>
        {showActions && (
          <div className="flex gap-2">
            <Button
              onClick={handleAdd}
              disabled={added || product.stock === 0}
              size="sm"
              className="flex-1"
            >
              {added ? "Added" : "Add to cart"}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="w-10"
              aria-label="Add to wishlist"
            >
              <Heart size={16} />
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
}
