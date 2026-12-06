import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BadgeCheck, Building2, Truck, Wallet } from "lucide-react";
import { StoreLayout } from "@/components/layout/StoreLayout";
import { ProductCard } from "@/components/shared/ProductCard";
import { Button } from "@/components/ui/button";
import { heroImage, productImages } from "@/mocks/images";
import { useDemo } from "@/store/demo-store";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "Nyundo Ltd — Tools & Building Materials in Kenya" },
    { name: "description", content: "Shop power tools, cement, steel, roofing, plumbing and electrical supplies from Nyundo Ltd." },
    { property: "og:title", content: "Nyundo Ltd — Tools & Building Materials" },
    { property: "og:description", content: "Hardware and building supplies for builders and homeowners across Kenya." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Home,
});

function Home() {
  const { data, categories } = useDemo();
  const featured = data.products.filter((p) => p.featured).slice(0, 8);
  return (
    <StoreLayout>
      <section className="relative isolate overflow-hidden">
        <img src={heroImage} alt="Nyundo hardware warehouse" fetchPriority="high" width={1792} height={1008} className="absolute inset-0 -z-10 h-full w-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-hero-overlay" />
        <div className="mx-auto max-w-7xl px-4 py-24 md:py-36">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/15 px-3 py-1 text-xs font-medium text-primary">Built for Kenyan builders</p>
          <h1 className="max-w-2xl text-4xl font-bold leading-[1.05] text-secondary-foreground md:text-6xl">Everything you need to <span className="text-primary">build it right.</span></h1>
          <p className="mt-5 max-w-xl text-base text-secondary-foreground/80 md:text-lg">From a single bag of cement to a full roofing package — genuine brands, contractor pricing and same-day delivery around Nairobi.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg"><Link to="/shop">Shop now <ArrowRight className="h-4 w-4" /></Link></Button>
            <Button asChild size="lg" variant="outline" className="border-secondary-foreground/30 bg-transparent text-secondary-foreground hover:bg-secondary-foreground/10 hover:text-secondary-foreground"><Link to="/login">Explore the business dashboards</Link></Button>
          </div>
        </div>
      </section>

      <section className="border-b bg-card">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-6 md:grid-cols-4">
          {[[Truck, "Same-day delivery", "Within Nairobi metro"], [Wallet, "Pay with M-Pesa", "Or pay on delivery"], [BadgeCheck, "Genuine brands", "Direct from distributors"], [Building2, "Contractor accounts", "Credit & bulk pricing"]].map(([Icon, t, s]) => {
            const I = Icon as typeof Truck;
            return <div key={String(t)} className="flex items-center gap-3"><I className="h-6 w-6 shrink-0 text-primary" /><div className="min-w-0"><p className="text-sm font-semibold">{String(t)}</p><p className="text-xs text-muted-foreground">{String(s)}</p></div></div>;
          })}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-16">
        <h2 className="text-2xl font-bold md:text-3xl">Shop by category</h2>
        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
          {categories.map((c) => (
            <Link key={c.id} to="/shop" search={{ cat: c.id }} className="group relative aspect-[4/3] overflow-hidden rounded-xl bg-muted">
              <img src={productImages[c.imageKey]} alt={c.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
              <div className="absolute inset-0 bg-linear-to-t from-secondary/90 via-secondary/20 to-transparent" />
              <div className="absolute bottom-3 left-3 right-3"><p className="font-display font-semibold text-secondary-foreground">{c.name}</p><p className="text-xs text-secondary-foreground/70">{c.blurb}</p></div>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-16">
        <div className="flex items-end justify-between"><h2 className="text-2xl font-bold md:text-3xl">Best sellers this week</h2><Link to="/shop" className="text-sm font-medium text-primary hover:underline">View all</Link></div>
        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">{featured.map((p) => <ProductCard key={p.id} product={p} />)}</div>
      </section>
    </StoreLayout>
  );
}
