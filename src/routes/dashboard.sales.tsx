import { createFileRoute } from "@tanstack/react-router";
import { FileSignature, Globe, Plus, ShoppingBag, Target } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { ItemsBuilder } from "@/components/shared/ItemsBuilder";
import { PageHeader, StatCard, StatusBadge } from "@/components/shared/ui-bits";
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
import type { LineItem, OrderStatus, Quotation } from "@/types";
import { formatDate, formatDateTime, formatKES } from "@/utils/format";
export const Route = createFileRoute("/dashboard/sales")({ component: Sales });
function NewQuote() {
  const { actions } = useDemo();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [items, setItems] = useState<LineItem[]>([]);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4" />
          New quotation
        </Button>
      </DialogTrigger>{" "}
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>New quotation</DialogTitle>
        </DialogHeader>{" "}
        <div>
          <Label htmlFor="qc">Customer name</Label>
          <Input id="qc" value={name} onChange={(e) => setName(e.target.value)} />
        </div>{" "}
        <ItemsBuilder items={items} onChange={setItems} />{" "}
        <Button
          disabled={!name || !items.length}
          onClick={() => {
            actions.addQuotation(name, items);
            toast.success("Demo quotation created");
            setOpen(false);
            setItems([]);
            setName("");
          }}
        >
          Create quotation
        </Button>{" "}
      </DialogContent>
    </Dialog>
  );
}
function Sales() {
  const { data, actions } = useDemo();
  const month = data.sales.filter((s) => s.date >= (data.sales[29]?.date ?? ""));
  const target = 2500000;
  const achieved = month.reduce((s, x) => s + x.total, 0);
  return (
    <div>
      {" "}
      <PageHeader
        title="Sales & Orders"
        subtitle="Quotations, online orders and sales history (sample data)"
        actions={<NewQuote />}
      />{" "}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {" "}
        <StatCard
          label="Monthly target"
          value={`${Math.round((achieved / target) * 100)}%`}
          icon={Target}
          hint={`${formatKES(achieved)} of ${formatKES(target)}`}
        />{" "}
        <StatCard
          label="Open quotations"
          value={String(
            data.quotations.filter((q) => q.status === "Sent" || q.status === "Draft").length,
          )}
          icon={FileSignature}
        />{" "}
        <StatCard
          label="Pending online orders"
          value={String(data.orders.filter((o) => o.status === "Pending").length)}
          icon={Globe}
        />{" "}
        <StatCard
          label="Avg. basket"
          value={formatKES(Math.round(achieved / Math.max(1, month.length)))}
          icon={ShoppingBag}
        />{" "}
      </div>{" "}
      <Tabs defaultValue="orders" className="mt-6">
        {" "}
        <TabsList>
          <TabsTrigger value="orders">Online orders</TabsTrigger>
          <TabsTrigger value="quotes">Quotations</TabsTrigger>
          <TabsTrigger value="history">Sales history</TabsTrigger>
        </TabsList>{" "}
        <TabsContent value="orders">
          <Card className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Delivery to</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>{" "}
              <TableBody>
                {data.orders.map((o) => (
                  <TableRow key={o.id}>
                    <TableCell className="font-medium">
                      {o.id}
                      <p className="text-xs text-muted-foreground">{formatDateTime(o.date)}</p>
                    </TableCell>
                    <TableCell>
                      {o.customerName}
                      <p className="text-xs text-muted-foreground">{o.phone}</p>
                    </TableCell>
                    <TableCell>{o.address}</TableCell>
                    <TableCell>{o.payment}</TableCell>
                    <TableCell className="text-right">{formatKES(o.total)}</TableCell>{" "}
                    <TableCell>
                      <Select
                        value={o.status}
                        onValueChange={(v) => {
                          actions.setOrderStatus(o.id, v as OrderStatus);
                          toast.success(`${o.id} → ${v}`);
                        }}
                      >
                        <SelectTrigger
                          className="h-8 w-32 border-0 p-0 shadow-none"
                          aria-label="Order status"
                        >
                          <StatusBadge status={o.status} />
                        </SelectTrigger>
                        <SelectContent>
                          {["Pending", "Processing", "Dispatched", "Delivered"].map((s) => (
                            <SelectItem key={s} value={s}>
                              {s}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>{" "}
        <TabsContent value="quotes">
          <Card className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Quote</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Valid until</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>{" "}
              <TableBody>
                {data.quotations.map((q) => (
                  <TableRow key={q.id}>
                    <TableCell className="font-medium">{q.id}</TableCell>
                    <TableCell>
                      {q.customerName}
                      <p className="text-xs text-muted-foreground">
                        {q.items.length} items · {q.preparedBy}
                      </p>
                    </TableCell>
                    <TableCell>{formatDate(q.date)}</TableCell>
                    <TableCell>{formatDate(q.validUntil)}</TableCell>
                    <TableCell className="text-right">{formatKES(q.total)}</TableCell>{" "}
                    <TableCell>
                      <Select
                        value={q.status}
                        onValueChange={(v) =>
                          actions.setQuoteStatus(q.id, v as Quotation["status"])
                        }
                      >
                        <SelectTrigger
                          className="h-8 w-28 border-0 p-0 shadow-none"
                          aria-label="Quote status"
                        >
                          <StatusBadge status={q.status} />
                        </SelectTrigger>
                        <SelectContent>
                          {["Draft", "Sent", "Accepted", "Expired"].map((s) => (
                            <SelectItem key={s} value={s}>
                              {s}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>{" "}
        <TabsContent value="history">
          <Card className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Receipt</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Branch</TableHead>
                  <TableHead>Cashier</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                </TableRow>
              </TableHeader>{" "}
              <TableBody>
                {data.sales.slice(0, 50).map((s) => (
                  <TableRow key={s.id}>
                    <TableCell className="font-medium">{s.id}</TableCell>
                    <TableCell className="whitespace-nowrap">{formatDateTime(s.date)}</TableCell>
                    <TableCell>{s.customerName}</TableCell>
                    <TableCell>{s.branch}</TableCell>
                    <TableCell>{s.cashier}</TableCell>
                    <TableCell className="text-right">{formatKES(s.total)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>{" "}
      </Tabs>{" "}
    </div>
  );
}
