import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function StatCard({ label, value, icon: Icon, hint, tone = "default" }: { label: string; value: string; icon: LucideIcon; hint?: string; tone?: "default" | "warn" | "good" }) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
          <p className="mt-2 truncate font-display text-2xl font-bold">{value}</p>
          {hint && <p className={cn("mt-1 text-xs", tone === "warn" ? "text-destructive" : tone === "good" ? "text-success" : "text-muted-foreground")}>{hint}</p>}
        </div>
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-accent text-accent-foreground"><Icon className="h-5 w-5" /></div>
      </div>
    </Card>
  );
}

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

const toneMap: Record<string, string> = {
  Received: "bg-success/15 text-success", Delivered: "bg-success/15 text-success", Accepted: "bg-success/15 text-success", Resolved: "bg-success/15 text-success", Active: "bg-success/15 text-success", IN: "bg-success/15 text-success",
  Ordered: "bg-accent text-accent-foreground", Processing: "bg-accent text-accent-foreground", Sent: "bg-accent text-accent-foreground", "In Progress": "bg-accent text-accent-foreground", Dispatched: "bg-accent text-accent-foreground", Probation: "bg-accent text-accent-foreground",
  Pending: "bg-warning/25 text-foreground", Open: "bg-warning/25 text-foreground", Draft: "bg-muted text-muted-foreground", ADJUST: "bg-muted text-muted-foreground", "On Leave": "bg-muted text-muted-foreground",
  Expired: "bg-destructive/15 text-destructive", High: "bg-destructive/15 text-destructive", OUT: "bg-secondary/10 text-foreground",
};
export function StatusBadge({ status }: { status: string }) {
  return <Badge variant="outline" className={cn("border-transparent font-medium", toneMap[status] ?? "bg-muted text-muted-foreground")}>{status}</Badge>;
}

export function ChartCard({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <Card className="p-5">
      <div className="mb-4 flex items-center justify-between gap-2"><h3 className="font-semibold">{title}</h3>{action}</div>
      {children}
    </Card>
  );
}
