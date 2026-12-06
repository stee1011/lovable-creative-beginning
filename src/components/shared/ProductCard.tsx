import { Plus, Star } from "lucide-react";
import { toast } from "sonner";
import type { Product } from "@/types";
import { productImages } from "@/mocks/images";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useDemo } from "@/store/demo-store";
import { formatKES } from "@/utils/format";

export function ProductCard({ product }: { product: Product }) {
  const { actions } = useDemo();
  const out = product.stock === 0;
  return (
    <Card className="group flex flex-col overflow-hidden p-0 transition-all hover:shadow-lg">
      <div className="relative aspect-square overflow-hidden bg-muted">
        <img
          src={productImages[product.imageKey]}
          alt={product.name}
          loading="lazy"
          width={512}
          height={512}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-md bg-white/90 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-secondary-foreground">
          {product.brand}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="text-[11px] text-muted-foreground">{product.sku}</p>
        <h3 className="line-clamp-2 font-sans text-sm font-semibold leading-snug">
          {product.name}
        </h3>
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <Star className="h-3.5 w-3.5 fill-primary text-primary" />
          {product.rating} ·{" "}
          {out ? (
            <span className="text-destructive">Out of stock</span>
          ) : (
            `${product.stock} in stock`
          )}
        </div>
        <div className="mt-auto flex items-center justify-between pt-2 border-t border-border">
          <div>
            <span className="font-display text-lg font-bold">{formatKES(product.price)}</span>
            <span className="text-xs text-muted-foreground"> /{product.unit}</span>
          </div>
          <Button
            size="icon"
            disabled={out}
            variant="default"
            aria-label={`Add ${product.name} to cart`}
            onClick={() => {
              actions.addToCart(product);
              toast.success("Added to cart", { description: product.name });
            }}
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
}
