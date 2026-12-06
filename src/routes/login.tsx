import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ShieldAlert } from "lucide-react";
import { Logo } from "@/components/shared/Logo";
import { Card } from "@/components/ui/card";
import { demoUsers, roleLabels } from "@/mocks/people.mock";
import { heroImage } from "@/mocks/images";
import { homeFor } from "@/modules/access";
import { useDemo } from "@/store/demo-store";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [
    { title: "Staff Login (Demo) — Nyundo Ltd" }, { name: "description", content: "Pick a demo account to preview each Nyundo dashboard." },
    { property: "og:title", content: "Staff Login — Nyundo Ltd" }, { property: "og:description", content: "Demo dashboards for every role." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: Login,
});

function Login() {
  const { actions } = useDemo();
  const navigate = useNavigate();
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden lg:block">
        <img src={heroImage} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-hero-overlay" />
        <div className="relative flex h-full flex-col justify-end p-12 text-secondary-foreground">
          <h2 className="max-w-md text-4xl font-bold">One system for the shop floor, the store room and the books.</h2>
          <p className="mt-3 max-w-md opacity-75">Preview every Nyundo dashboard with realistic sample data.</p>
        </div>
      </div>
      <div className="flex flex-col justify-center px-6 py-12 sm:px-12">
        <Logo />
        <h1 className="mt-10 text-3xl font-bold">Choose a demo account</h1>
        <p className="mt-2 text-sm text-muted-foreground">Each account opens the dashboard for that role. No password needed.</p>
        <div className="mt-4 flex items-start gap-2 rounded-lg border border-warning/50 bg-warning/10 p-3 text-xs">
          <ShieldAlert className="h-4 w-4 shrink-0" /><span>Demonstration login only. Switching roles here changes what you see — it is not real security.</span>
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {demoUsers.map((u) => (
            <button key={u.id} onClick={() => { actions.login(u); void navigate({ to: homeFor(u.role) }); }} className="text-left">
              <Card className="grid grid-cols-[40px_minmax(0,1fr)] items-center gap-3 p-3 transition-colors hover:border-primary hover:bg-accent/40">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-secondary text-sm font-semibold text-secondary-foreground">{u.avatar}</span>
                <span className="min-w-0"><span className="block truncate text-sm font-semibold">{roleLabels[u.role]}</span><span className="block truncate text-xs text-muted-foreground">{u.name} · {u.email}</span></span>
              </Card>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
