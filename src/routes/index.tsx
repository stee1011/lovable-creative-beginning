import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BadgeCheck, Building2, Truck, Wallet } from "lucide-react";
import { StoreLayout } from "@/components/layout/StoreLayout";
import { ProductCard } from "@/components/shared/ProductCard";
import { Button } from "@/components/ui/button";
import { productImages } from "@/mocks/images";
import { useDemo } from "@/store/demo-store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Nyundo Ltd — Tools & Building Materials in Kenya" },
      {
        name: "description",
        content:
          "Shop power tools, cement, steel, roofing, plumbing and electrical supplies from Nyundo Ltd.",
      },
      { property: "og:title", content: "Nyundo Ltd — Tools & Building Materials" },
      {
        property: "og:description",
        content: "Hardware and building supplies for builders and homeowners across Kenya.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

function Home() {
  const { data, categories } = useDemo();
  const featured = data.products.filter((p) => p.featured).slice(0, 8);
  return (
    <StoreLayout>
      <section className="relative isolate flex min-h-[34rem] items-center overflow-hidden bg-secondary md:min-h-[42rem]">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-br from-primary via-primary/90 to-slate-950"
        />
        <div className="absolute inset-0 -z-10 bg-hero-overlay" />
        <div className="mx-auto w-full max-w-7xl px-4 py-20 md:py-28">
          <div className="max-w-3xl">
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-white backdrop-blur-sm">
              <BadgeCheck className="h-4 w-4 text-accent" />
              Built for Kenyan builders
            </p>
            <h1 className="max-w-3xl text-4xl font-bold leading-[1.05] tracking-tight text-white sm:text-5xl md:text-7xl">
              Everything you need to <span className="text-accent">build it right.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-white/85 md:text-lg">
              From a single bag of cement to a full roofing package — genuine brands, contractor
              pricing and same-day delivery around Nairobi.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button
                asChild
                size="lg"
                className="bg-white text-primary shadow-lg hover:bg-white/90"
              >
                <Link to="/shop">
                  Shop building supplies <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-white/45 bg-white/5 text-white hover:bg-white/15 hover:text-white"
              >
                <Link to="/login">Explore the business dashboards</Link>
              </Button>
            </div>
            <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3 text-sm font-medium text-white/85">
              <span className="inline-flex items-center gap-2">
                <Truck className="h-4 w-4 text-accent" />
                Nairobi delivery
              </span>
              <span className="inline-flex items-center gap-2">
                <BadgeCheck className="h-4 w-4 text-accent" />
                Genuine brands
              </span>
              <span className="inline-flex items-center gap-2">
                <Wallet className="h-4 w-4 text-accent" />
                M-Pesa accepted
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-border bg-card">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-6 gap-y-7 px-4 py-8 md:grid-cols-4 md:py-9">
          {[
            [Truck, "Same-day delivery", "Within Nairobi metro"],
            [Wallet, "Pay with M-Pesa", "Or pay on delivery"],
            [BadgeCheck, "Genuine brands", "Direct from distributors"],
            [Building2, "Contractor accounts", "Credit & bulk pricing"],
          ].map(([Icon, t, s]) => {
            const I = Icon as typeof Truck;
            return (
              <div key={String(t)} className="flex items-center gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-muted text-primary">
                  <I className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold">{String(t)}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{String(s)}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 md:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-primary">
              Find what you need
            </p>
            <h2 className="text-2xl font-bold md:text-3xl">Shop by category</h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
            Quality materials and trusted tools for every stage of your next project.
          </p>
        </div>
        <div className="mt-7 grid grid-cols-2 gap-4 md:grid-cols-4">
          {categories.map((c) => (
            <Link
              key={c.id}
              to="/shop"
              search={{ cat: c.id }}
              className="group relative aspect-[4/3] overflow-hidden rounded-2xl bg-secondary shadow-sm transition-shadow hover:shadow-lg"
            >
              <img
                src={productImages[c.imageKey]}
                alt={c.name}
                loading="lazy"
                className="h-full w-full object-cover text-transparent transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-linear-to-t from-secondary/95 via-secondary/25 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-4 md:p-5">
                <p className="font-display text-sm font-bold text-secondary-foreground md:text-base">
                  {c.name}
                </p>
                <p className="mt-1 text-xs text-secondary-foreground/75">{c.blurb}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-y border-border bg-muted/40">
        <div className="mx-auto max-w-7xl px-4 py-16 md:py-20">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-primary">
                Made for your next project
              </p>
              <h2 className="text-2xl font-bold md:text-3xl">Best sellers this week</h2>
            </div>
            <Link
              to="/shop"
              className="shrink-0 text-sm font-semibold text-primary hover:underline"
            >
              View all <span aria-hidden="true">→</span>
            </Link>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 md:py-20">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-primary">
              All products
            </p>
            <h2 className="text-2xl font-bold md:text-3xl">Browse the full catalogue</h2>
          </div>
          <Link
            to="/shop"
            className="shrink-0 text-sm font-semibold text-primary hover:underline"
          >
            Shop all <span aria-hidden="true">→</span>
          </Link>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {data.products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
        {data.products.length === 0 && (
          <p className="py-20 text-center text-muted-foreground">No products available.</p>
        )}
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-16 md:pt-20">
        <div className="flex flex-col items-start justify-between gap-5 rounded-2xl bg-secondary px-6 py-8 text-secondary-foreground sm:flex-row sm:items-center sm:px-10 sm:py-9">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-accent">
              Building something bigger?
            </p>
            <h2 className="mt-2 text-xl font-bold text-secondary-foreground md:text-2xl">
              Get the right supplies for the job.
            </h2>
            <p className="mt-2 text-sm text-secondary-foreground/75">
              Browse trusted tools and materials, all in one place.
            </p>
          </div>
          <Button asChild size="lg" className="shrink-0 bg-white text-primary hover:bg-white/90">
            <Link to="/shop">
              Explore the shop <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>
    </StoreLayout>
  );
}
