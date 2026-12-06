import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const KPI_TONES: Record<string, { bg: string; text: string; border: string }> = {
  default: { bg: "bg-muted/30", text: "text-muted-foreground", border: "border-border" },
  good: { bg: "bg-success/10", text: "text-success", border: "border-success/20" },
  warn: { bg: "bg-warning/10", text: "text-warning", border: "border-warning/20" },
  teal: { bg: "bg-accent/10", text: "text-accent-foreground", border: "border-accent/20" },
  navy: { bg: "bg-primary/10", text: "text-primary", border: "border-primary/20" },
};

export function StatCard({
  label,
  value,
  icon: Icon,
  hint,
  tone = "default",
}: {
  label: string;
  value: string;
  icon: LucideIcon;
  hint?: string;
  tone?: "default" | "warn" | "good" | "teal" | "navy";
}) {
  const style = KPI_TONES[tone];
  return (
    <Card className={cn("kpi-card p-5", style.border)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            {label}
          </p>
          <p className="mt-2 truncate font-display text-3xl font-bold">{value}</p>
          {hint && <p className={cn("mt-1 text-xs", style.text)}>{hint}</p>}
        </div>
        <div className={cn("kpi-icon", style.bg, style.text.replace("text-", "bg-"))}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </Card>
  );
}

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

const toneMap: Record<string, string> = {
  Received: "bg-success/10 text-success border-success/20",
  Delivered: "bg-success/10 text-success border-success/20",
  Accepted: "bg-success/10 text-success border-success/20",
  Resolved: "bg-success/10 text-success border-success/20",
  Active: "bg-success/10 text-success border-success/20",
  IN: "bg-success/10 text-success border-success/20",
  Ordered: "bg-accent/10 text-accent-foreground border-accent/20",
  Processing: "bg-accent/10 text-accent-foreground border-accent/20",
  Sent: "bg-accent/10 text-accent-foreground border-accent/20",
  "In Progress": "bg-accent/10 text-accent-foreground border-accent/20",
  Dispatched: "bg-accent/10 text-accent-foreground border-accent/20",
  Probation: "bg-accent/10 text-accent-foreground border-accent/20",
  Pending: "bg-warning/10 text-warning border-warning/20",
  Open: "bg-warning/10 text-warning border-warning/20",
  Draft: "bg-muted text-muted-foreground border-border",
  ADJUST: "bg-muted text-muted-foreground border-border",
  "On Leave": "bg-muted text-muted-foreground border-border",
  Expired: "bg-destructive/10 text-destructive border-destructive/20",
  High: "bg-destructive/10 text-destructive border-destructive/20",
  OUT: "bg-secondary/10 text-secondary border-secondary/20",
  Closed: "bg-success/10 text-success border-success/20",
  Cancelled: "bg-destructive/10 text-destructive border-destructive/20",
  Rejected: "bg-destructive/10 text-destructive border-destructive/20",
  Approved: "bg-success/10 text-success border-success/20",
  Completed: "bg-success/10 text-success border-success/20",
};
export function StatusBadge({ status }: { status: string }) {
  const style = toneMap[status] ?? "bg-muted text-muted-foreground border-border";
  const [bg, text, border] = style.split(" ");
  return (
    <Badge variant="outline" className={cn("status-badge font-medium", bg, text, border)}>
      {status}
    </Badge>
  );
}

export function ChartCard({
  title,
  children,
  action,
}: {
  title: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <Card className="p-6">
      <div className="mb-4 flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold">{title}</h3>
        {action}
      </div>
      {children}
    </Card>
  );
}
