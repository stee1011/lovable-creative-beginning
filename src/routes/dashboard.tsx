import { createFileRoute, Link, Outlet, useLocation, useNavigate } from "@tanstack/react-router";
import { BarChart3, Boxes, Calculator, Headphones, LayoutDashboard, LogOut, Menu, RotateCcw, ShoppingBag, Store, Truck, Users, UserCog } from "lucide-react";
import { useState } from "react";
import { DemoBanner } from "@/components/shared/DemoBanner";
import { Logo } from "@/components/shared/Logo";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { demoUsers, roleLabels } from "@/mocks/people.mock";
import { homeFor, moduleMeta, roleModules, type ModuleKey } from "@/modules/access";
import { useDemo } from "@/store/demo-store";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard (Demo) — Nyundo Ltd" }, { name: "robots", content: "noindex" }] }),
  component: DashboardLayout,
});

const icons: Record<ModuleKey, typeof Store> = { overview: LayoutDashboard, pos: ShoppingBag, sales: BarChart3, customers: Users, inventory: Boxes, procurement: Truck, accounting: Calculator, hr: UserCog, support: Headphones };

function Nav({ onPick }: { onPick?: () => void }) {
  const { data } = useDemo();
  const path = useLocation({ select: (l) => l.pathname });
  const mods = data.user ? roleModules[data.user.role] : [];
  return (
    <nav className="space-y-1">
      {mods.map((m) => { const I = icons[m]; const to = moduleMeta[m].to; const active = to === "/dashboard" ? path === "/dashboard" || path === "/dashboard/" : path.startsWith(to);
        return <Link key={m} to={to} onClick={onPick} className={cn("flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors", active ? "bg-sidebar-primary font-semibold text-sidebar-primary-foreground" : "text-sidebar-foreground hover:bg-sidebar-accent")}><I className="h-4 w-4" />{moduleMeta[m].label}</Link>; })}
      <Link to="/" onClick={onPick} className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-sidebar-foreground hover:bg-sidebar-accent"><Store className="h-4 w-4" />View storefront</Link>
    </nav>
  );
}

function DashboardLayout() {
  const { data, loaded, actions } = useDemo();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  if (!loaded) return <div className="grid min-h-screen place-items-center text-muted-foreground">Loading demo…</div>;
  if (!data.user) return (
    <div className="grid min-h-screen place-items-center px-4 text-center"><div><h1 className="text-2xl font-bold">Pick a demo account first</h1><Button asChild className="mt-4"><Link to="/login">Go to demo login</Link></Button></div></div>
  );
  const u = data.user;
  return (
    <div className="min-h-screen bg-muted/40">
      <DemoBanner />
      <div className="flex">
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col bg-sidebar p-4 lg:flex">
          <div className="mb-8 px-2"><Logo light /></div>
          <Nav />
        </aside>
        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b bg-background px-4">
            <div className="flex items-center gap-2">
              <Sheet open={open} onOpenChange={setOpen}>
                <SheetTrigger asChild><Button size="icon" variant="ghost" className="lg:hidden" aria-label="Menu"><Menu className="h-5 w-5" /></Button></SheetTrigger>
                <SheetContent side="left" className="w-64 bg-sidebar p-4"><SheetTitle className="sr-only">Menu</SheetTitle><div className="mb-8 px-2"><Logo light /></div><Nav onPick={() => setOpen(false)} /></SheetContent>
              </Sheet>
              <span className="hidden text-sm text-muted-foreground sm:inline">{u.branch}</span>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="gap-2"><span className="grid h-6 w-6 place-items-center rounded-full bg-secondary text-[10px] text-secondary-foreground">{u.avatar}</span><span className="text-sm">{roleLabels[u.role]}</span></Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64">
                <DropdownMenuLabel>Switch demo role</DropdownMenuLabel>
                {demoUsers.map((d) => <DropdownMenuItem key={d.id} onClick={() => { actions.login(d); void navigate({ to: homeFor(d.role) }); }} className={cn(d.id === u.id && "font-semibold")}>{roleLabels[d.role]} <span className="ml-auto text-xs text-muted-foreground">{d.name.split(" ")[0]}</span></DropdownMenuItem>)}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => { actions.reset(); toast.success("Sample data restored"); }}><RotateCcw className="h-4 w-4" />Reset sample data</DropdownMenuItem>
                <DropdownMenuItem onClick={() => { actions.logout(); void navigate({ to: "/login" }); }}><LogOut className="h-4 w-4" />Sign out</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </header>
          <main className="p-4 md:p-8"><Outlet /></main>
        </div>
      </div>
    </div>
  );
}
