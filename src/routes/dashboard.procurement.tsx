import { createFileRoute } from "@tanstack/react-router";
import { ClipboardList, Plus, Truck, Wallet } from "lucide-react";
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
import { lowStock } from "@/store/selectors";
import type { LineItem } from "@/types";
import { formatDate, formatKES } from "@/utils/format";

export const Route = createFileRoute("/dashboard/procurement")({ component: Procurement });

function NewPO() {
  const { data, actions } = useDemo();
  const [open, setOpen] = useState(false);
  const [sid, setSid] = useState("");
  const [items, setItems] = useState<LineItem[]>([]);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4" />
          New purchase order
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>New purchase order</DialogTitle>
        </DialogHeader>
        <Select value={sid} onValueChange={setSid}>
          <SelectTrigger aria-label="Supplier">
            <SelectValue placeholder="Choose supplier" />
          </SelectTrigger>
          <SelectContent>
            {data.suppliers.map((s) => (
              <SelectItem key={s.id} value={s.id}>
                {s.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <ItemsBuilder items={items} onChange={setItems} priceFactor={0.75} />
        <Button
          disabled={!sid || !items.length}
          onClick={() => {
            const s = data.suppliers.find((x) => x.id === sid);
            if (!s) return;
            actions.createPO(s, items);
            toast.success("Demo purchase order created");
            setItems([]);
            setSid("");
            setOpen(false);
          }}
        >
          Create order
        </Button>
      </DialogContent>
    </Dialog>
  );
}
function NewSupplier() {
  const { actions } = useDemo();
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({
    name: "",
    contact: "",
    phone: "",
    email: "",
    category: "",
    leadDays: 5,
  });
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">Add supplier</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New supplier</DialogTitle>
        </DialogHeader>
        <form
          className="grid gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            actions.addSupplier(f);
            toast.success("Demo supplier added");
            setOpen(false);
          }}
        >
          {(["name", "contact", "phone", "email", "category"] as const).map((k) => (
            <div key={k}>
              <Label htmlFor={`s-${k}`} className="capitalize">
                {k}
              </Label>
              <Input
                id={`s-${k}`}
                required
                value={f[k]}
                onChange={(e) => setF({ ...f, [k]: e.target.value })}
              />
            </div>
          ))}
          <Button type="submit">Save supplier</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function Procurement() {
  const { data, actions } = useDemo();
  const open = data.purchaseOrders.filter((p) => p.status === "Ordered");
  return (
    <div>
      <PageHeader
        title="Procurement"
        subtitle="Purchase orders and suppliers (sample data)"
        actions={
          <>
            <NewSupplier />
            <NewPO />
          </>
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Open purchase orders" value={String(open.length)} icon={ClipboardList} />
        <StatCard
          label="Value on order"
          value={formatKES(open.reduce((s, p) => s + p.total, 0))}
          icon={Truck}
        />
        <StatCard
          label="Owed to suppliers"
          value={formatKES(data.suppliers.reduce((s, x) => s + x.balance, 0))}
          icon={Wallet}
        />
        <StatCard
          label="Items to reorder"
          value={String(lowStock(data.products).length)}
          icon={ClipboardList}
          tone="warn"
        />
      </div>
      <Tabs defaultValue="po" className="mt-6">
        <TabsList>
          <TabsTrigger value="po">Purchase orders</TabsTrigger>
          <TabsTrigger value="sup">Suppliers</TabsTrigger>
          <TabsTrigger value="re">Reorder suggestions</TabsTrigger>
        </TabsList>
        <TabsContent value="po">
          <Card className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>PO</TableHead>
                  <TableHead>Supplier</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Expected</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.purchaseOrders.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="font-medium">{p.id}</TableCell>
                    <TableCell>
                      {p.supplierName}
                      <p className="text-xs text-muted-foreground">{p.items.length} lines</p>
                    </TableCell>
                    <TableCell>{formatDate(p.date)}</TableCell>
                    <TableCell>{formatDate(p.expected)}</TableCell>
                    <TableCell className="text-right">{formatKES(p.total)}</TableCell>
                    <TableCell>
                      <StatusBadge status={p.status} />
                    </TableCell>
                    <TableCell>
                      {p.status !== "Received" && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            actions.receivePO(p.id);
                            toast.success(`${p.id} received — demo stock increased`);
                          }}
                        >
                          Mark received
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>
        <TabsContent value="sup">
          <Card className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Supplier</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Lead time</TableHead>
                  <TableHead>Rating</TableHead>
                  <TableHead className="text-right">Balance owed</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.suppliers.map((s) => (
                  <TableRow key={s.id}>
                    <TableCell className="font-medium">{s.name}</TableCell>
                    <TableCell>
                      {s.contact}
                      <p className="text-xs text-muted-foreground">{s.phone}</p>
                    </TableCell>
                    <TableCell>{s.category}</TableCell>
                    <TableCell>{s.leadDays} days</TableCell>
                    <TableCell>★ {s.rating}</TableCell>
                    <TableCell className="text-right">{formatKES(s.balance)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>
        <TabsContent value="re">
          <Card className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead className="text-right">In stock</TableHead>
                  <TableHead className="text-right">Reorder level</TableHead>
                  <TableHead className="text-right">Suggested qty</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {lowStock(data.products).map((p) => (
                  <TableRow key={p.id}>
                    <TableCell>{p.name}</TableCell>
                    <TableCell className="text-right text-destructive">{p.stock}</TableCell>
                    <TableCell className="text-right">{p.reorderLevel}</TableCell>
                    <TableCell className="text-right font-semibold">
                      {p.reorderLevel * 3 - p.stock}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
