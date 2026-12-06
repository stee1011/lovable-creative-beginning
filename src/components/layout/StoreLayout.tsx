import { Link } from "@tanstack/react-router";
import { LayoutDashboard, MapPin, Phone, ShoppingCart } from "lucide-react";
import type { ReactNode } from "react";
import { Logo } from "@/components/shared/Logo";
import { DemoBanner } from "@/components/shared/DemoBanner";
import { Button } from "@/components/ui/button";
import { useDemo } from "@/store/demo-store";

export function StoreLayout({ children }: { children: ReactNode }) {
  const { data } = useDemo();
  const count = data.cart.reduce((s, c) => s + c.qty, 0);
  return (
    <div className="min-h-screen bg-background">
      <DemoBanner />
      <header className="sticky top-0 z-40 border-b border-border bg-card/90 backdrop-blur shadow-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4">
          <Logo />
          <nav className="hidden items-center gap-6 text-sm font-medium md:flex">
            <Link
              to="/"
              className="text-muted-foreground hover:text-foreground"
              activeProps={{ className: "text-foreground" }}
              activeOptions={{ exact: true }}
            >
              Home
            </Link>
            <Link
              to="/shop"
              className="text-muted-foreground hover:text-foreground"
              activeProps={{ className: "text-foreground" }}
            >
              Shop
            </Link>
          </nav>
          <div className="flex items-center gap-2">
            <Button asChild variant="default" size="sm">
              <Link to="/login">
                <LayoutDashboard className="h-4 w-4" />
                <span className="hidden sm:inline">Staff login</span>
              </Link>
            </Button>
            <Button asChild size="sm" className="relative">
              <Link to="/cart" aria-label="Cart">
                <ShoppingCart className="h-4 w-4" />
                <span className="hidden sm:inline">Cart</span>
                {count > 0 && (
                  <span className="absolute -right-2 -top-2 grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[10px] text-primary-foreground">
                    {count}
                  </span>
                )}
              </Link>
            </Button>
          </div>
        </div>
      </header>
      <main>{children}</main>
      <footer className="mt-20 bg-secondary text-secondary-foreground shadow-sm rounded-3xl">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 md:grid-cols-3">
          <div>
            <Logo light />
            <p className="mt-3 max-w-xs text-sm opacity-80">
              Tools, building materials and trusted advice for builders, contractors and homeowners
              across Kenya.
            </p>
          </div>
          <div className="space-y-2 text-sm opacity-90">
            <p className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-accent" />
              Nairobi HQ · Thika · Nakuru (sample branches)
            </p>
            <p className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-accent" />
              0700 000 000 (demo number)
            </p>
          </div>
          <p className="text-xs opacity-70 md:text-right">
            © 2026 Nyundo Ltd · Frontend demonstration
          </p>
        </div>
      </footer>
    </div>
  );
}
