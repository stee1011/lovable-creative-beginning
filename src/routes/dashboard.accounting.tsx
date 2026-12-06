import { createFileRoute } from "@tanstack/react-router";
import {
  Banknote,
  Download,
  FileText,
  Landmark,
  Plus,
  Receipt,
  Scale,
  TrendingDown,
} from "lucide-react";
import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import { ReceiptDialog } from "@/components/shared/ReceiptDialog";
import { ChartCard, PageHeader, StatCard } from "@/components/shared/ui-bits";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useDemo } from "@/store/demo-store";
import { profitAndLoss, revenueByDay } from "@/store/selectors";
import type { PaymentMethod, Sale } from "@/types";
import { exportCsv, formatDate, formatDateTime, formatKES } from "@/utils/format";
export const Route = createFileRoute("/dashboard/accounting")({ component: Accounting });
const expenseCats = [
  "Rent",
  "Utilities",
  "Transport",
  "Salaries",
  "Marketing",
  "Maintenance",
  "Office",
  "Licences",
  "Internet",
  "Security",
];
function ExpenseDialog() {
  const { actions } = useDemo();
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({
    category: "Transport",
    description: "",
    amount: 0,
    method: "M-Pesa" as PaymentMethod,
  });
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4" />
          Record expense
        </Button>
      </DialogTrigger>{" "}
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Record sample expense</DialogTitle>
        </DialogHeader>{" "}
        <form
          className="grid gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (f.amount <= 0) return;
            actions.addExpense(f);
            toast.success("Demo expense recorded");
            setOpen(false);
            setF({ ...f, description: "", amount: 0 });
          }}
        >
          {" "}
          <div>
            <Label>Category</Label>
            <Select value={f.category} onValueChange={(v) => setF({ ...f, category: v })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {expenseCats.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>{" "}
          <div>
            <Label htmlFor="ed">Description</Label>
            <Input
              id="ed"
              required
              value={f.description}
              onChange={(e) => setF({ ...f, description: e.target.value })}
            />
          </div>{" "}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="ea">Amount (KES)</Label>
              <Input
                id="ea"
                type="number"
                min={1}
                required
                value={f.amount || ""}
                onChange={(e) => setF({ ...f, amount: Number(e.target.value) })}
              />
            </div>{" "}
            <div>
              <Label>Paid via</Label>
              <Select
                value={f.method}
                onValueChange={(v) => setF({ ...f, method: v as PaymentMethod })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {["M-Pesa", "Cash", "Card"].map((m) => (
                    <SelectItem key={m} value={m}>
                      {m}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>{" "}
          <Button type="submit">Save expense</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
function Accounting() {
  const { data } = useDemo();
  const [days, setDays] = useState("30");
  const [receipt, setReceipt] = useState<Sale | null>(null);
  const series = useMemo(() => revenueByDay(data.sales, Number(days)), [data.sales, days]);
  const from = series[0]?.date ?? "";
  const pl = profitAndLoss(data, from);
  const weekly = useMemo(() => {
    const out: { label: string; revenue: number; expenses: number }[] = [];
    for (let i = 0; i < series.length; i += 7) {
      const chunk = series.slice(i, i + 7);
      const a = chunk[0]?.date ?? "";
      const b = chunk[chunk.length - 1]?.date ?? "";
      out.push({
        label: chunk[0]?.label ?? "",
        revenue: chunk.reduce((s, x) => s + x.total, 0),
        expenses: data.expenses
          .filter((e) => e.date.slice(0, 10) >= a && e.date.slice(0, 10) <= b)
          .reduce((s, e) => s + e.amount, 0),
      });
    }
    return out;
  }, [series, data.expenses]);
  const receivables = data.customers.filter((c) => c.balance > 0);
  const invoices = data.sales.filter((s) => s.method === "Credit");
  return (
    <div>
      {" "}
      <PageHeader
        title="Accounting"
        subtitle="Financial overview — all figures are demonstration data"
        actions={
          <>
            <Select value={days} onValueChange={setDays}>
              <SelectTrigger className="w-40" aria-label="Period">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">Last 7 days</SelectItem>
                <SelectItem value="30">Last 30 days</SelectItem>
                <SelectItem value="60">Last 60 days</SelectItem>
              </SelectContent>
            </Select>{" "}
            <Button
              variant="outline"
              onClick={() =>
                exportCsv(`nyundo-pnl-demo-${days}d.csv`, [
                  { Item: "Revenue (net of VAT)", KES: pl.revenue },
                  { Item: "Cost of goods sold", KES: pl.cogs },
                  { Item: "Gross profit", KES: pl.grossProfit },
                  { Item: "Operating expenses", KES: pl.expenses },
                  { Item: "Net profit", KES: pl.netProfit },
                  { Item: "VAT collected", KES: pl.vat },
                ])
              }
            >
              <Download className="h-4 w-4" />
              Export P&L
            </Button>
            <ExpenseDialog />
          </>
        }
      />{" "}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {" "}
        <StatCard label="Revenue (net)" value={formatKES(pl.revenue)} icon={Banknote} />{" "}
        <StatCard label="Operating expenses" value={formatKES(pl.expenses)} icon={TrendingDown} />{" "}
        <StatCard
          label="Net profit"
          value={formatKES(pl.netProfit)}
          icon={Scale}
          tone={pl.netProfit >= 0 ? "good" : "warn"}
          hint={`Margin ${pl.revenue ? Math.round((pl.netProfit / pl.revenue) * 100) : 0}%`}
        />{" "}
        <StatCard
          label="VAT payable (16%)"
          value={formatKES(pl.vat)}
          icon={Landmark}
          hint="Due to KRA by the 20th"
        />{" "}
      </div>{" "}
      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        {" "}
        <div className="xl:col-span-2">
          <ChartCard title="Revenue vs expenses (weekly)">
            <div className="h-72">
              <ResponsiveContainer>
                <BarChart data={weekly}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="label" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v: number) => `${Math.round(v / 1000)}k`}
                  />
                  <Tooltip formatter={(v: number) => formatKES(v)} />
                  <Legend />
                  <Bar
                    dataKey="revenue"
                    name="Revenue"
                    fill="var(--chart-1)"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="expenses"
                    name="Expenses"
                    fill="var(--chart-2)"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>{" "}
        <Card className="p-6">
          <h3 className="mb-4 font-semibold">Profit & loss</h3>{" "}
          <dl className="space-y-2 text-sm">
            {[
              ["Revenue (net of VAT)", pl.revenue],
              ["Cost of goods sold", -pl.cogs],
              ["Gross profit", pl.grossProfit],
              ["Operating expenses", -pl.expenses],
            ].map(([k, v]) => (
              <div key={String(k)} className="flex justify-between">
                <dt className="text-muted-foreground">{k}</dt>
                <dd>{formatKES(Number(v))}</dd>
              </div>
            ))}{" "}
            <div className="flex justify-between border-t pt-2 text-base font-bold">
              <dt>Net profit</dt>
              <dd>{formatKES(pl.netProfit)}</dd>
            </div>
          </dl>{" "}
          <h3 className="mb-2 mt-6 font-semibold">Receivables</h3>{" "}
          <ul className="space-y-1 text-sm">
            {receivables.map((c) => (
              <li key={c.id} className="flex justify-between gap-2">
                <span className="truncate">{c.name}</span>
                <span className="shrink-0">{formatKES(c.balance)}</span>
              </li>
            ))}
          </ul>{" "}
        </Card>{" "}
      </div>{" "}
      <Tabs defaultValue="journal" className="mt-6">
        {" "}
        <TabsList className="flex-wrap">
          <TabsTrigger value="journal">Journal</TabsTrigger>
          <TabsTrigger value="receipts">Receipts</TabsTrigger>
          <TabsTrigger value="invoices">Credit invoices</TabsTrigger>
          <TabsTrigger value="expenses">Expenses</TabsTrigger>
        </TabsList>{" "}
        <TabsContent value="journal">
          <Card className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Entry</TableHead>
                  <TableHead>Account</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead className="text-right">Debit</TableHead>
                  <TableHead className="text-right">Credit</TableHead>
                </TableRow>
              </TableHeader>{" "}
              <TableBody>
                {data.ledger.slice(0, 40).map((l) => (
                  <TableRow key={l.id}>
                    <TableCell className="whitespace-nowrap">{formatDate(l.date)}</TableCell>
                    <TableCell className="text-muted-foreground">{l.id}</TableCell>
                    <TableCell className="font-medium">{l.account}</TableCell>
                    <TableCell>{l.description}</TableCell>
                    <TableCell className="text-right">
                      {l.debit ? formatKES(l.debit) : "—"}
                    </TableCell>
                    <TableCell className="text-right">
                      {l.credit ? formatKES(l.credit) : "—"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>{" "}
        <TabsContent value="receipts">
          <Card className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Receipt</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead className="text-right">VAT</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>{" "}
              <TableBody>
                {data.sales.slice(0, 40).map((s) => (
                  <TableRow key={s.id}>
                    <TableCell className="font-medium">{s.id}</TableCell>
                    <TableCell className="whitespace-nowrap">{formatDateTime(s.date)}</TableCell>
                    <TableCell>{s.customerName}</TableCell>
                    <TableCell>{s.method}</TableCell>
                    <TableCell className="text-right">{formatKES(s.vat)}</TableCell>
                    <TableCell className="text-right">{formatKES(s.total)}</TableCell>
                    <TableCell>
                      <Button size="sm" onClick={() => setReceipt(s)}>
                        <Receipt className="h-3.5 w-3.5" />
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>{" "}
        <TabsContent value="invoices">
          <Card className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Invoice</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>{" "}
              <TableBody>
                {invoices.map((s) => (
                  <TableRow key={s.id}>
                    <TableCell className="font-medium">{s.id.replace("RCP", "INV")}</TableCell>
                    <TableCell>{formatDate(s.date)}</TableCell>
                    <TableCell>{s.customerName}</TableCell>
                    <TableCell className="text-right">{formatKES(s.total)}</TableCell>
                    <TableCell>
                      <Button size="sm" onClick={() => setReceipt(s)}>
                        <FileText className="h-3.5 w-3.5" />
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>{" "}
        <TabsContent value="expenses">
          <Card className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                </TableRow>
              </TableHeader>{" "}
              <TableBody>
                {data.expenses.map((e) => (
                  <TableRow key={e.id}>
                    <TableCell>{formatDate(e.date)}</TableCell>
                    <TableCell>{e.category}</TableCell>
                    <TableCell>{e.description}</TableCell>
                    <TableCell>{e.method}</TableCell>
                    <TableCell className="text-right">{formatKES(e.amount)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>{" "}
      </Tabs>{" "}
      <ReceiptDialog sale={receipt} onClose={() => setReceipt(null)} />{" "}
    </div>
  );
}
