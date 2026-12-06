import { createFileRoute } from "@tanstack/react-router";
import { AlertTriangle, Banknote, Package, Receipt, ShoppingCart, TrendingUp } from "lucide-react";
import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChartCard, PageHeader, StatCard, StatusBadge } from "@/components/shared/ui-bits";
import { Card } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { roleLabels } from "@/mocks/people.mock";
import { useDemo } from "@/store/demo-store";
import { lowStock, profitAndLoss, revenueByDay, stockValue } from "@/store/selectors";
import { formatDateTime, formatKES } from "@/utils/format";

export const Route = createFileRoute("/dashboard/")({ component: Overview });
const COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
];

function Overview() {
  const { data, categories } = useDemo();
  const [days, setDays] = useState("30");
  const n = Number(days);
  const series = useMemo(() => revenueByDay(data.sales, n), [data.sales, n]);
  const from = series[0]?.date ?? "";
  const pl = profitAndLoss(data, from);
  const periodSales = data.sales.filter((s) => s.date >= from);
  const low = lowStock(data.products);
  const sv = stockValue(data.products);
  const byCat = categories
    .map((c) => ({
      name: c.name,
      value: periodSales.reduce(
        (s, x) =>
          s +
          x.items
            .filter((i) => data.products.find((p) => p.id === i.productId)?.categoryId === c.id)
            .reduce((a, i) => a + i.qty * i.price, 0),
        0,
      ),
    }))
    .filter((c) => c.value > 0);
  const byBranch = ["Nairobi HQ", "Thika", "Nakuru"].map((b) => ({
    name: b,
    total: periodSales.filter((s) => s.branch === b).reduce((a, s) => a + s.total, 0),
  }));
  const role = data.user?.role ?? "owner";

  return (
    <div>
      <PageHeader
        title={`${roleLabels[role]} overview`}
        subtitle={`Good morning, ${data.user?.name.split(" ")[0] ?? ""}. Here's how Nyundo is doing (sample data).`}
        actions={
          <Select value={days} onValueChange={setDays}>
            <SelectTrigger className="w-40" aria-label="Period">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Last 7 days</SelectItem>
              <SelectItem value="30">Last 30 days</SelectItem>
              <SelectItem value="60">Last 60 days</SelectItem>
            </SelectContent>
          </Select>
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Revenue (incl. VAT)"
          value={formatKES(periodSales.reduce((s, x) => s + x.total, 0))}
          icon={TrendingUp}
          hint={`${periodSales.length} transactions`}
        />
        <StatCard
          label="Net profit"
          value={formatKES(pl.netProfit)}
          icon={Banknote}
          tone={pl.netProfit >= 0 ? "good" : "warn"}
          hint={`Gross profit ${formatKES(pl.grossProfit)}`}
        />
        <StatCard
          label="Stock value (retail)"
          value={formatKES(sv.retail)}
          icon={Package}
          hint={`At cost ${formatKES(sv.cost)}`}
        />
        <StatCard
          label="Low-stock items"
          value={String(low.length)}
          icon={AlertTriangle}
          tone={low.length ? "warn" : "good"}
          hint="At or below reorder level"
        />
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <ChartCard title="Daily revenue">
            <div className="h-72">
              <ResponsiveContainer>
                <AreaChart data={series}>
                  <defs>
                    <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.4} />
                      <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="label" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v: number) => `${Math.round(v / 1000)}k`}
                  />
                  <Tooltip formatter={(v: number) => formatKES(v)} />
                  <Area
                    type="monotone"
                    dataKey="total"
                    stroke="var(--chart-1)"
                    strokeWidth={2}
                    fill="url(#g)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>
        <ChartCard title="Sales by category">
          <div className="h-72">
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={byCat}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={55}
                  outerRadius={95}
                  paddingAngle={2}
                >
                  {byCat.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v: number) => formatKES(v)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <ChartCard title="Revenue by branch">
          <div className="h-60">
            <ResponsiveContainer>
              <BarChart data={byBranch}>
                <XAxis dataKey="name" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis hide />
                <Tooltip formatter={(v: number) => formatKES(v)} />
                <Bar dataKey="total" radius={[6, 6, 0, 0]} fill="var(--chart-2)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
        <Card className="p-6">
          <h3 className="mb-3 flex items-center gap-2 font-semibold">
            <Receipt className="h-4 w-4" />
            Latest sales
          </h3>
          <ul className="divide-y text-sm">
            {data.sales.slice(0, 6).map((s) => (
              <li key={s.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 py-2">
                <span className="min-w-0">
                  <span className="block truncate font-medium">{s.customerName}</span>
                  <span className="text-xs text-muted-foreground">
                    {s.id} · {formatDateTime(s.date)} · {s.method}
                  </span>
                </span>
                <span className="font-semibold">{formatKES(s.total)}</span>
              </li>
            ))}
          </ul>
        </Card>
        <Card className="p-6">
          <h3 className="mb-3 flex items-center gap-2 font-semibold">
            <ShoppingCart className="h-4 w-4" />
            Needs attention
          </h3>
          <ul className="divide-y text-sm">
            {low.slice(0, 4).map((p) => (
              <li key={p.id} className="flex justify-between gap-2 py-2">
                <span className="truncate">{p.name}</span>
                <span className="shrink-0 text-destructive">{p.stock} left</span>
              </li>
            ))}
            {data.orders
              .filter((o) => o.status === "Pending")
              .slice(0, 3)
              .map((o) => (
                <li key={o.id} className="flex justify-between gap-2 py-2">
                  <span className="truncate">Online order {o.id}</span>
                  <StatusBadge status={o.status} />
                </li>
              ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
