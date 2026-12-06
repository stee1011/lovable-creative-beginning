import { createFileRoute } from "@tanstack/react-router";
import {
  AlertTriangle,
  Boxes,
  Download,
  PackagePlus,
  Search,
  SlidersHorizontal,
  Warehouse,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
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
import { productImages } from "@/mocks/images";
import { useDemo } from "@/store/demo-store";
import { lowStock, stockValue } from "@/store/selectors";
import type { Product } from "@/types";
import { exportCsv, formatDateTime, formatKES, formatNum } from "@/utils/format";
export const Route = createFileRoute("/dashboard/inventory")({ component: Inventory });
function AdjustDialog({ product }: { product: Product }) {
  const { actions } = useDemo();
  const [open, setOpen] = useState(false);
  const [delta, setDelta] = useState(0);
  const [reason, setReason] = useState("Stock count");
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline">
          <SlidersHorizontal className="h-3.5 w-3.5" />
          Adjust
        </Button>
      </DialogTrigger>{" "}
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Adjust stock: {product.name}</DialogTitle>
        </DialogHeader>{" "}
        <p className="text-sm text-muted-foreground">
          Current: {product.stock} {product.unit}
        </p>{" "}
        <div className="grid gap-3">
          <div>
            <Label htmlFor="dl">Change (use negative to reduce)</Label>
            <Input
              id="dl"
              type="number"
              value={delta}
              onChange={(e) => setDelta(Number(e.target.value))}
            />
          </div>{" "}
          <div>
            <Label htmlFor="rs">Reason</Label>
            <Input id="rs" value={reason} onChange={(e) => setReason(e.target.value)} />
          </div>{" "}
          <Button
            onClick={() => {
              if (!delta) return;
              actions.adjustStock(product.id, delta, reason);
              toast.success("Demo stock updated");
              setOpen(false);
              setDelta(0);
            }}
          >
            Save adjustment
          </Button>
        </div>{" "}
      </DialogContent>
    </Dialog>
  );
}
function AddProductDialog() {
  const { actions, categories } = useDemo();
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({
    name: "",
    brand: "",
    categoryId: "cat-hand",
    price: 0,
    cost: 0,
    stock: 0,
    reorderLevel: 10,
    unit: "pc",
  });
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <PackagePlus className="h-4 w-4" />
          Add product
        </Button>
      </DialogTrigger>{" "}
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New product</DialogTitle>
        </DialogHeader>{" "}
        <form
          className="grid grid-cols-2 gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            const c = categories.find((x) => x.id === f.categoryId);
            actions.addProduct({
              ...f,
              sku: `NYD-NEW-${Date.now().toString().slice(-4)}`,
              imageKey: c?.imageKey ?? "hand",
              description: f.name,
            });
            toast.success("Demo product added");
            setOpen(false);
          }}
        >
          {" "}
          <div className="col-span-2">
            <Label htmlFor="pn">Name</Label>
            <Input
              id="pn"
              required
              value={f.name}
              onChange={(e) => setF({ ...f, name: e.target.value })}
            />
          </div>{" "}
          <div>
            <Label htmlFor="pb">Brand</Label>
            <Input
              id="pb"
              required
              value={f.brand}
              onChange={(e) => setF({ ...f, brand: e.target.value })}
            />
          </div>{" "}
          <div>
            <Label>Category</Label>
            <Select value={f.categoryId} onValueChange={(v) => setF({ ...f, categoryId: v })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {categories.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>{" "}
          {(["price", "cost", "stock", "reorderLevel"] as const).map((k) => (
            <div key={k}>
              <Label htmlFor={k}>
                {k === "reorderLevel" ? "Reorder level" : k[0]?.toUpperCase() + k.slice(1)}
              </Label>
              <Input
                id={k}
                type="number"
                min={0}
                value={f[k]}
                onChange={(e) => setF({ ...f, [k]: Number(e.target.value) })}
              />
            </div>
          ))}{" "}
          <Button type="submit" className="col-span-2">
            Add product
          </Button>{" "}
        </form>
      </DialogContent>
    </Dialog>
  );
}
function Inventory() {
  const { data, categories } = useDemo();
  const [q, setQ] = useState("");
  const [onlyLow, setOnlyLow] = useState(false);
  const low = lowStock(data.products);
  const sv = stockValue(data.products);
  const list = data.products.filter(
    (p) =>
      (!onlyLow || p.stock <= p.reorderLevel) &&
      `${p.name} ${p.sku}`.toLowerCase().includes(q.toLowerCase()),
  );
  const catName = (id: string) => categories.find((c) => c.id === id)?.name ?? "";
  return (
    <div>
      {" "}
      <PageHeader
        title="Inventory"
        subtitle="Stock levels, adjustments and movements (sample data)"
        actions={
          <>
            <Button
              variant="outline"
              onClick={() =>
                exportCsv(
                  "nyundo-stock-demo.csv",
                  data.products.map((p) => ({
                    SKU: p.sku,
                    Name: p.name,
                    Stock: p.stock,
                    Reorder: p.reorderLevel,
                    Cost: p.cost,
                    Price: p.price,
                  })),
                )
              }
            >
              <Download className="h-4 w-4" />
              Export
            </Button>
            <AddProductDialog />
          </>
        }
      />{" "}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {" "}
        <StatCard label="Products" value={String(data.products.length)} icon={Boxes} />{" "}
        <StatCard
          label="Units on hand"
          value={formatNum(data.products.reduce((s, p) => s + p.stock, 0))}
          icon={Warehouse}
        />{" "}
        <StatCard label="Stock value at cost" value={formatKES(sv.cost)} icon={Boxes} />{" "}
        <StatCard
          label="Below reorder level"
          value={String(low.length)}
          icon={AlertTriangle}
          tone="warn"
          hint="Reorder soon"
        />{" "}
      </div>{" "}
      <Tabs defaultValue="stock" className="mt-6">
        {" "}
        <TabsList>
          <TabsTrigger value="stock">Stock levels</TabsTrigger>
          <TabsTrigger value="moves">Movements</TabsTrigger>
        </TabsList>{" "}
        <TabsContent value="stock">
          <Card className="p-0">
            {" "}
            <div className="flex flex-wrap items-center gap-3 border-b p-3">
              <div className="relative min-w-48 flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search products"
                  className="pl-9"
                  aria-label="Search inventory"
                />
              </div>{" "}
              <Button
                variant={onlyLow ? "default" : "outline"}
                size="sm"
                onClick={() => setOnlyLow(!onlyLow)}
              >
                Low stock only
              </Button>
            </div>{" "}
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead className="text-right">Stock</TableHead>
                  <TableHead className="text-right">Reorder</TableHead>
                  <TableHead className="text-right">Cost</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>{" "}
              <TableBody>
                {list.map((p) => (
                  <TableRow key={p.id}>
                    {" "}
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <img
                          src={productImages[p.imageKey]}
                          alt=""
                          className="h-9 w-9 shrink-0 rounded object-cover"
                        />
                        <div className="min-w-0">
                          <p className="truncate font-medium">{p.name}</p>
                          <p className="text-xs text-muted-foreground">{p.sku}</p>
                        </div>
                      </div>
                    </TableCell>{" "}
                    <TableCell className="text-muted-foreground">{catName(p.categoryId)}</TableCell>{" "}
                    <TableCell
                      className={
                        p.stock <= p.reorderLevel
                          ? "text-right font-semibold text-destructive"
                          : "text-right font-semibold"
                      }
                    >
                      {formatNum(p.stock)} {p.unit}
                    </TableCell>{" "}
                    <TableCell className="text-right">{p.reorderLevel}</TableCell>
                    <TableCell className="text-right">{formatKES(p.cost)}</TableCell>
                    <TableCell className="text-right">{formatKES(p.price)}</TableCell>{" "}
                    <TableCell>
                      <AdjustDialog product={p} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>{" "}
        <TabsContent value="moves">
          <Card className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead className="text-right">Qty</TableHead>
                  <TableHead>Reference</TableHead>
                  <TableHead>By</TableHead>
                </TableRow>
              </TableHeader>{" "}
              <TableBody>
                {data.movements.slice(0, 60).map((m) => (
                  <TableRow key={m.id}>
                    <TableCell className="whitespace-nowrap">{formatDateTime(m.date)}</TableCell>
                    <TableCell>{m.productName}</TableCell>
                    <TableCell>
                      <StatusBadge status={m.type} />
                    </TableCell>
                    <TableCell className="text-right">
                      {m.type === "OUT" ? `-${m.qty}` : m.qty > 0 ? `+${m.qty}` : m.qty}
                    </TableCell>
                    <TableCell className="text-muted-foreground">{m.reference}</TableCell>
                    <TableCell>{m.by}</TableCell>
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
