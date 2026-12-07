import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Eye, EyeOff, Lock, Mail, ShieldAlert } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Logo } from "@/components/shared/Logo";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { demoUsers, roleLabels } from "@/mocks/people.mock";
import { homeFor } from "@/modules/access";
import { useDemo } from "@/store/demo-store";
import { USE_MOCKS } from "@/services/api/client";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Staff Login — Nyundo Ltd" },
      { name: "description", content: "Sign in to the Nyundo hardware management system." },
      { property: "og:title", content: "Staff Login — Nyundo Ltd" },
      { property: "og:description", content: "Demo dashboards for every role." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Login,
});

function Login() {
  const { actions } = useDemo();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    void actions
      .login(email, password)
      .then((user) => navigate({ to: homeFor(user.role) }))
      .catch((error: unknown) =>
        toast.error("Sign-in failed", {
          description: error instanceof Error ? error.message : "Please check your credentials.",
        }),
      )
      .finally(() => setSubmitting(false));
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden lg:block">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-primary via-slate-900 to-slate-950"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 to-black/90" />
        <div className="relative flex h-full flex-col justify-end p-12 text-white">
          <h2 className="max-w-md text-4xl font-bold tracking-tight">
            One system for the shop floor, the store room and the books.
          </h2>
          <p className="mt-3 max-w-md text-slate-300">
            Access the tools your team needs to manage stock, sales and daily operations.
          </p>
        </div>
      </div>
      <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-24">
        <Logo className="h-8" />
        <div className="mt-10 flex max-w-md flex-col">
          <h1 className="text-3xl font-bold tracking-tight">Staff login</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {USE_MOCKS
              ? "Select a sample role to preview the dashboard."
              : "Sign in with your staff account to access the dashboard."}
          </p>
          {USE_MOCKS ? (
            <>
              <Card className="mt-6 p-6">
                <div className="grid gap-3 sm:grid-cols-2">
                  {demoUsers.map((u) => (
                    <button
                      key={u.id}
                      onClick={() => {
                        void actions.login(u).then(() => navigate({ to: homeFor(u.role) }));
                      }}
                      className="text-left"
                    >
                      <Card className="grid grid-cols-[48px_minmax(0,1fr)] items-center gap-4 p-4 transition-colors hover:border-primary/50">
                        <span className="grid h-11 w-11 place-items-center rounded-xl bg-primary/10 font-semibold text-primary">
                          {u.avatar}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-semibold">
                            {roleLabels[u.role]}
                          </span>
                          <span className="block truncate text-xs text-muted-foreground">
                            {u.name} · {u.email}
                          </span>
                        </span>
                      </Card>
                    </button>
                  ))}
                </div>
              </Card>
              <div className="mt-6 flex items-start gap-2 rounded-lg border border-warning/20 bg-warning/5 p-3 text-xs">
                <ShieldAlert className="h-4 w-4 shrink-0 text-warning" />
                <span className="text-warning-foreground">
                  Mock mode only. Switching roles changes the preview and is not authentication.
                </span>
              </div>
            </>
          ) : (
            <Card className="mt-6 p-6">
              <form className="grid gap-4" onSubmit={submit}>
                <div className="grid gap-2">
                  <Label htmlFor="login-email">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="login-email"
                      type="email"
                      autoComplete="username"
                      className="pl-9"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      required
                    />
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="login-password">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="login-password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      className="pl-9 pr-10"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      required
                    />
                    <button
                      type="button"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
                <Button type="submit" disabled={submitting}>
                  {submitting ? "Signing in..." : "Sign in"}
                </Button>
              </form>
              <p className="mt-4 text-xs text-muted-foreground">
                Local seeded account credentials are listed in the project README.
              </p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
