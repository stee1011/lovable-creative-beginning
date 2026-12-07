import { createFileRoute, Link, Outlet, useLocation, useNavigate } from "@tanstack/react-router";
import {
  BarChart3,
  Boxes,
  Calculator,
  FlaskConical,
  Headphones,
  LayoutDashboard,
  LogOut,
  Menu,
  MapPinned,
  RotateCcw,
  ShoppingBag,
  Store,
  Truck,
  Users,
  UserCog,
} from "lucide-react";
import { useState } from "react";
import { DemoBanner } from "@/components/shared/DemoBanner";
import { Logo } from "@/components/shared/Logo";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { demoUsers, roleLabels } from "@/mocks/people.mock";
import { homeFor, moduleMeta, roleModules, type ModuleKey } from "@/modules/access";
import { useDemo } from "@/store/demo-store";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { USE_MOCKS } from "@/services/api/client";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [{ title: "Dashboard — Nyundo Ltd" }, { name: "robots", content: "noindex" }],
  }),
  component: DashboardLayout,
});

const icons: Record<ModuleKey, typeof Store> = {
  overview: LayoutDashboard,
  pos: ShoppingBag,
  sales: BarChart3,
  customers: Users,
  inventory: Boxes,
  procurement: Truck,
  accounting: Calculator,
  etims: FlaskConical,
  hr: UserCog,
  support: Headphones,
  delivery: MapPinned,
};

function Nav({ onPick }: { onPick?: () => void }) {
  const { data } = useDemo();
  const path = useLocation({ select: (l) => l.pathname });
  const mods = data.user ? roleModules[data.user.role] : [];
  return (
    <nav className="space-y-2">
      {mods.map((m) => {
        const I = icons[m];
        const to = moduleMeta[m].to;
        const active =
          to === "/dashboard"
            ? path === "/dashboard" || path === "/dashboard/"
            : path.startsWith(to);
        return (
          <Link
            key={m}
            to={to}
            onClick={onPick}
            className={cn("sidebar-nav-item", active ? "active" : "")}
          >
            <I className="h-4 w-4" />
            {moduleMeta[m].label}
          </Link>
        );
      })}
      <Link to="/" onClick={onPick} className="sidebar-nav-item">
        <Store className="h-4 w-4" />
        View storefront
      </Link>
    </nav>
  );
}

function DashboardLayout() {
  const { data, loaded, actions } = useDemo();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  if (!loaded)
    return (
      <div className="grid min-h-screen place-items-center text-muted-foreground">
        Loading HMS data…
      </div>
    );
  if (!data.user)
    return (
      <div className="grid min-h-screen place-items-center px-4 text-center">
        <div>
          <h1 className="text-2xl font-bold">Sign in to continue</h1>
          <Button asChild className="mt-4" variant="default">
            <Link to="/login">Go to sign in</Link>
          </Button>
        </div>
      </div>
    );
  const u = data.user;
  return (
    <div className="min-h-screen bg-background">
      <DemoBanner />
      <div className="flex">
        <aside className="sticky top-0 hidden h-screen w-72 shrink-0 flex-col bg-primary p-6 text-white lg:flex border-r border-secondary">
          <div className="mb-10">
            <Logo light className="h-8" />
          </div>
          <Nav />
        </aside>
        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border bg-card px-6 shadow-sm">
            <div className="flex items-center gap-3">
              <Sheet open={open} onOpenChange={setOpen}>
                <SheetTrigger asChild>
                  <Button size="icon" variant="ghost" className="lg:hidden" aria-label="Menu">
                    <Menu className="h-5 w-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-72 bg-primary p-6 text-white">
                  <SheetTitle className="sr-only">Menu</SheetTitle>
                  <div className="mb-10">
                    <Logo light className="h-8" />
                  </div>
                  <Nav onPick={() => setOpen(false)} />
                </SheetContent>
              </Sheet>
              <span className="hidden text-sm text-muted-foreground sm:inline">{u.branch}</span>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="gap-2">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-secondary text-[10px] text-secondary-foreground">
                    {u.avatar}
                  </span>
                  <span className="text-sm font-medium">{roleLabels[u.role]}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="w-64 bg-card border border-border shadow-lg"
              >
                <DropdownMenuLabel className="text-xs font-semibold uppercase tracking-wider">
                  {u.name}
                </DropdownMenuLabel>
                {USE_MOCKS && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuLabel className="text-xs font-semibold uppercase tracking-wider">
                      Switch demo role
                    </DropdownMenuLabel>
                    {demoUsers.map((d) => (
                      <DropdownMenuItem
                        key={d.id}
                        onClick={() => {
                          void actions.login(d).then(() => navigate({ to: homeFor(d.role) }));
                        }}
                        className={cn(d.id === u.id && "bg-primary/10 font-semibold text-primary")}
                      >
                        {roleLabels[d.role]}{" "}
                        <span className="ml-auto text-xs text-muted-foreground">
                          {d.name.split(" ")[0]}
                        </span>
                      </DropdownMenuItem>
                    ))}
                    <DropdownMenuItem
                      onClick={() => {
                        actions.reset();
                        toast.success("Sample data restored");
                      }}
                    >
                      <RotateCcw className="h-4 w-4" />
                      Reset sample data
                    </DropdownMenuItem>
                  </>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => {
                    actions.logout();
                    void navigate({ to: "/login" });
                  }}
                >
                  <LogOut className="h-4 w-4" />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </header>
          <main className="p-4 md:p-8">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
