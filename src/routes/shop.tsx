import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useMemo } from "react";
import { StoreLayout } from "@/components/layout/StoreLayout";
import { ProductCard } from "@/components/shared/ProductCard";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useDemo } from "@/store/demo-store";
import { cn } from "@/lib/utils";

type ShopSearch = { q?: string; cat?: string; sort?: string };
export const Route = createFileRoute("/shop")({
  validateSearch: (s: Record<string, unknown>): ShopSearch => ({
    ...(typeof s["q"] === "string" && s["q"] ? { q: s["q"] } : {}),
    ...(typeof s["cat"] === "string" && s["cat"] ? { cat: s["cat"] } : {}),
    ...(typeof s["sort"] === "string" && s["sort"] ? { sort: s["sort"] } : {}),
  }),
  head: () => ({
    meta: [
      { title: "Shop Hardware & Building Materials — Nyundo Ltd" },
      {
        name: "description",
        content: "Browse tools, cement, steel, plumbing, electrical, paint, roofing and fasteners.",
      },
      { property: "og:title", content: "Shop — Nyundo Ltd" },
      { property: "og:description", content: "Browse the Nyundo hardware catalogue." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Shop,
});

function Shop() {
  const { q = "", cat, sort = "featured" } = Route.useSearch();
  const navigate = useNavigate({ from: "/shop" });
  const { data, categories } = useDemo();
  const list = useMemo(() => {
    const term = q.toLowerCase();
    const l = data.products.filter(
      (p) =>
        (!cat || p.categoryId === cat) &&
        (!term || `${p.name} ${p.brand} ${p.sku}`.toLowerCase().includes(term)),
    );
    if (sort === "price-asc") l.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") l.sort((a, b) => b.price - a.price);
    if (sort === "featured") l.sort((a, b) => Number(!!b.featured) - Number(!!a.featured));
    return l;
  }, [data.products, q, cat, sort]);
  const set = (patch: ShopSearch) =>
    navigate({ to: ".", search: (prev) => ({ ...prev, ...patch }), replace: true });

  return (
    <StoreLayout>
      <div className="mx-auto max-w-7xl px-4 py-10">
        <h1 className="text-3xl font-bold">Shop</h1>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => set({ q: e.target.value })}
              placeholder="Search cement, drills, taps, SKU…"
              className="pl-9"
              aria-label="Search products"
            />
          </div>
          <Select value={sort} onValueChange={(v) => set({ sort: v })}>
            <SelectTrigger className="sm:w-48" aria-label="Sort">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="featured">Featured</SelectItem>
              <SelectItem value="price-asc">Price: low to high</SelectItem>
              <SelectItem value="price-desc">Price: high to low</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {[{ id: "", name: "All" }, ...categories].map((c) => (
            <button
              key={c.id}
              onClick={() =>
                navigate({
                  to: ".",
                  search: (prev) => {
                    const { cat: _c, ...rest } = prev;
                    return c.id ? { ...rest, cat: c.id } : rest;
                  },
                  replace: true,
                })
              }
              className={cn(
                "rounded-full border px-3 py-1.5 text-sm transition-colors",
                (cat ?? "") === c.id
                  ? "border-primary bg-primary text-primary-foreground"
                  : "bg-card hover:bg-muted",
              )}
            >
              {c.name}
            </button>
          ))}
        </div>
        <p className="mt-6 text-sm text-muted-foreground">{list.length} products</p>
        <div className="mt-3 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {list.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
        {list.length === 0 && (
          <p className="py-20 text-center text-muted-foreground">No products match your search.</p>
        )}
      </div>
    </StoreLayout>
  );
}
