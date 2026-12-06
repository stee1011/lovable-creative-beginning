import { createFileRoute } from "@tanstack/react-router";
import {
  Banknote,
  CreditCard,
  Minus,
  Plus,
  Search,
  Smartphone,
  Trash2,
  UserRound,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { ReceiptDialog } from "@/components/shared/ReceiptDialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { productImages } from "@/mocks/images";
import { totals, useDemo } from "@/store/demo-store";
import type { LineItem, PaymentMethod, Sale } from "@/types";
import { formatKES } from "@/utils/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/dashboard/pos")({ component: POS });

type HeldSale = {
  id: number;
  cart: LineItem[];
  customerId: string;
  discount: number;
  method: PaymentMethod;
};

const methods: { m: PaymentMethod; icon: typeof Banknote }[] = [
  { m: "M-Pesa", icon: Smartphone },
  { m: "Cash", icon: Banknote },
  { m: "Card", icon: CreditCard },
  { m: "Credit", icon: UserRound },
];

function POS() {
  const { data, categories, actions } = useDemo();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [cart, setCart] = useState<LineItem[]>([]);
  const [method, setMethod] = useState<PaymentMethod>("M-Pesa");
  const [customerId, setCustomerId] = useState("walk-in");
  const [discount, setDiscount] = useState(0);
  const [receipt, setReceipt] = useState<Sale | null>(null);
  const [heldSales, setHeldSales] = useState<HeldSale[]>([]);
  const [mpesaPending, setMpesaPending] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const customerRef = useRef<HTMLButtonElement>(null);
  const discountRef = useRef<HTMLInputElement>(null);
  const list = useMemo(
    () =>
      data.products.filter(
        (p) =>
          (!cat || p.categoryId === cat) &&
          `${p.name} ${p.sku} ${p.brand}`.toLowerCase().includes(q.toLowerCase()),
      ),
    [data.products, q, cat],
  );
  const stockOf = (id: string) => data.products.find((p) => p.id === id)?.stock ?? 0;
  const add = (id: string) => {
    const p = data.products.find((x) => x.id === id);
    if (!p) return;
    setCart((c) => {
      const ex = c.find((i) => i.productId === id);
      const next = (ex?.qty ?? 0) + 1;
      if (next > p.stock) {
        toast.error("Not enough stock");
        return c;
      }
      return ex
        ? c.map((i) => (i.productId === id ? { ...i, qty: next } : i))
        : [...c, { productId: id, name: p.name, qty: 1, price: p.price }];
    });
  };
  const setQty = (id: string, qty: number) =>
    setCart((c) =>
      qty <= 0
        ? c.filter((i) => i.productId !== id)
        : c.map((i) => (i.productId === id ? { ...i, qty: Math.min(qty, stockOf(id)) } : i)),
    );
  const t = totals(cart, discount);
  const customer = data.customers.find((c) => c.id === customerId) ?? null;

  const completeSale = (paymentMethod: PaymentMethod, confirmation?: string) => {
    if (!cart.length) return;
    if (paymentMethod === "Credit" && !customer) {
      toast.error("Choose a customer account for credit sales");
      return;
    }
    const sale = actions.recordSale(cart, paymentMethod, customer, discount);
    setCart([]);
    setDiscount(0);
    setMpesaPending(false);
    setReceipt(sale);
    toast.success(`Demo sale ${sale.id} recorded`, {
      description:
        confirmation ??
        (paymentMethod === "M-Pesa" ? "M-Pesa payment simulated — no money moved." : undefined),
    });
  };

  const charge = () => {
    if (!cart.length) return;
    if (method === "Credit" && !customer) {
      toast.error("Choose a customer account for credit sales");
      customerRef.current?.focus();
      return;
    }
    if (method === "M-Pesa") {
      setMpesaPending(true);
      toast.info("Demo STK request sent — waiting for customer PIN", {
        description: "No payment request was sent to Safaricom.",
      });
      return;
    }
    completeSale(method);
  };

  const holdSale = () => {
    if (!cart.length) return;
    setHeldSales((sales) => [...sales, { id: Date.now(), cart, customerId, discount, method }]);
    setCart([]);
    setCustomerId("walk-in");
    setDiscount(0);
    setMpesaPending(false);
    toast.success("Sale held on this device");
  };

  const resumeSale = (held: HeldSale) => {
    if (cart.length) {
      toast.error("Hold or clear the current sale before resuming another");
      return;
    }
    setCart(held.cart);
    setCustomerId(held.customerId);
    setDiscount(held.discount);
    setMethod(held.method);
    setHeldSales((sales) => sales.filter((sale) => sale.id !== held.id));
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (!receipt && cart.length) {
          setCart([]);
          setDiscount(0);
          setMpesaPending(false);
        }
        return;
      }
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      switch (event.key) {
        case "F2":
          event.preventDefault();
          searchRef.current?.focus();
          break;
        case "F4":
          event.preventDefault();
          customerRef.current?.focus();
          break;
        case "F6":
          event.preventDefault();
          discountRef.current?.focus();
          break;
        case "F8":
          event.preventDefault();
          holdSale();
          break;
        case "F9":
          event.preventDefault();
          charge();
          break;
        case "F10":
          event.preventDefault();
          setMethod("M-Pesa");
          break;
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_400px]">
      <div className="min-w-0">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              ref={searchRef}
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(event) => {
                if (event.key !== "Enter") return;
                const match = data.products.find(
                  (product) => product.sku.toLowerCase() === q.trim().toLowerCase(),
                );
                if (match) {
                  event.preventDefault();
                  add(match.id);
                  setQ("");
                }
              }}
              placeholder="Scan or search by name / SKU"
              className="h-11 pl-9"
              aria-label="Search products"
            />
          </div>
        </div>
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {[{ id: "", name: "All" }, ...categories].map((c) => (
            <button
              key={c.id}
              onClick={() => setCat(c.id)}
              className={cn(
                "shrink-0 rounded-full border px-3 py-1.5 text-xs",
                cat === c.id ? "border-primary bg-primary text-primary-foreground" : "bg-card",
              )}
            >
              {c.name}
            </button>
          ))}
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {list.length === 0 && (
            <p className="col-span-full rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
              No products match this search.
            </p>
          )}
          {list.map((p) => (
            <button
              key={p.id}
              disabled={p.stock === 0}
              onClick={() => add(p.id)}
              className="text-left disabled:opacity-40"
            >
              <Card className="overflow-hidden p-0 transition-all hover:border-primary active:scale-[0.98]">
                <img
                  src={productImages[p.imageKey]}
                  alt=""
                  className="aspect-[4/3] w-full object-cover"
                  loading="lazy"
                />
                <div className="p-2.5">
                  <p className="line-clamp-2 text-xs font-medium leading-tight">{p.name}</p>
                  <div className="mt-1 flex items-center justify-between">
                    <span className="text-sm font-bold">{formatKES(p.price)}</span>
                    <span
                      className={cn(
                        "text-[10px]",
                        p.stock <= p.reorderLevel ? "text-destructive" : "text-muted-foreground",
                      )}
                    >
                      {p.stock}
                    </span>
                  </div>
                </div>
              </Card>
            </button>
          ))}
        </div>
      </div>

      <Card className="flex h-fit flex-col gap-4 p-5 xl:sticky xl:top-20">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold">Current sale</h2>
          {cart.length > 0 && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setCart([]);
                setDiscount(0);
                setMpesaPending(false);
              }}
            >
              <X className="h-4 w-4" />
              Clear
            </Button>
          )}
        </div>
        <Select
          value={customerId}
          onValueChange={(value) => {
            setCustomerId(value);
            setMpesaPending(false);
          }}
        >
          <SelectTrigger ref={customerRef} aria-label="Customer (F4)">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="walk-in">Walk-in customer</SelectItem>
            {data.customers.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <ul className="max-h-72 divide-y overflow-y-auto">
          {cart.length === 0 && (
            <li className="py-8 text-center text-sm text-muted-foreground">
              Tap products to add them.
            </li>
          )}
          {cart.map((i) => (
            <li
              key={i.productId}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 py-2"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{i.name}</p>
                <p className="text-xs text-muted-foreground">
                  {formatKES(i.price)} · {formatKES(i.price * i.qty)}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <Button
                  size="icon"
                  variant="outline"
                  className="h-7 w-7"
                  aria-label="Decrease"
                  onClick={() => setQty(i.productId, i.qty - 1)}
                >
                  <Minus className="h-3 w-3" />
                </Button>
                <Input
                  value={i.qty}
                  onChange={(e) => setQty(i.productId, Number(e.target.value) || 0)}
                  className="h-7 w-12 px-1 text-center"
                  aria-label="Quantity"
                />
                <Button
                  size="icon"
                  variant="outline"
                  className="h-7 w-7"
                  aria-label="Increase"
                  onClick={() => setQty(i.productId, i.qty + 1)}
                >
                  <Plus className="h-3 w-3" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-7 w-7"
                  aria-label="Remove"
                  onClick={() => setQty(i.productId, 0)}
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-2 text-sm">
          <span className="text-muted-foreground">Discount (KES)</span>
          <Input
            ref={discountRef}
            type="number"
            min={0}
            value={discount}
            onChange={(e) => setDiscount(Math.max(0, Number(e.target.value)))}
            className="ml-auto h-8 w-28"
            aria-label="Discount"
          />
        </div>
        <div className="space-y-1 border-t pt-3 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Net</span>
            <span>{formatKES(t.subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">VAT 16% (inclusive)</span>
            <span>{formatKES(t.vat)}</span>
          </div>
          <div className="flex justify-between pt-1 font-display text-2xl font-bold">
            <span>Total</span>
            <span>{formatKES(t.gross)}</span>
          </div>
        </div>
        <div className="grid grid-cols-4 gap-2">
          {methods.map(({ m, icon: I }) => (
            <button
              key={m}
              onClick={() => {
                setMethod(m);
                setMpesaPending(false);
              }}
              className={cn(
                "flex flex-col items-center gap-1 rounded-md border p-2 text-xs",
                method === m ? "border-primary bg-accent font-semibold" : "",
              )}
            >
              <I className="h-4 w-4" />
              {m}
            </button>
          ))}
        </div>
        {method === "M-Pesa" && mpesaPending && (
          <div className="space-y-2 rounded-lg border border-accent/40 bg-accent/10 p-3">
            <p className="flex items-center gap-2 text-sm font-semibold">
              <Smartphone className="h-4 w-4" />
              Waiting for M-Pesa PIN
            </p>
            <p className="text-xs text-muted-foreground">
              STK push is represented for preview only. Confirming below records a demo sale; no
              payment is verified or sent.
            </p>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                className="flex-1"
                onClick={() => setMpesaPending(false)}
              >
                Cancel
              </Button>
              <Button
                size="sm"
                className="flex-1"
                onClick={() => completeSale("M-Pesa", "Demo confirmation only — no money moved.")}
              >
                Simulate confirmation
              </Button>
            </div>
          </div>
        )}
        {heldSales.length > 0 && (
          <div className="space-y-2 rounded-lg border p-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Held sales in this session
            </p>
            {heldSales.map((held, index) => (
              <Button
                key={held.id}
                size="sm"
                variant="outline"
                className="w-full justify-between"
                onClick={() => resumeSale(held)}
              >
                <span>
                  Held sale {index + 1} · {held.cart.length} lines
                </span>
                <span>{formatKES(totals(held.cart, held.discount).gross)}</span>
              </Button>
            ))}
          </div>
        )}
        <div className="flex gap-2">
          <Button
            size="lg"
            variant="outline"
            className="h-12 flex-1 text-base"
            disabled={!cart.length}
            onClick={holdSale}
            title="Hold sale (F8)"
          >
            Hold <kbd className="text-xs">F8</kbd>
          </Button>
          <Button
            size="lg"
            className="h-12 flex-[2] text-base"
            disabled={!cart.length || mpesaPending}
            onClick={charge}
            title="Charge sale (F9)"
          >
            {method === "M-Pesa" ? "Send M-Pesa request" : "Charge"} {formatKES(t.gross)}
          </Button>
        </div>
        <p className="text-center text-[11px] text-muted-foreground">
          F2 Search · F4 Customer · F6 Discount · F8 Hold · F9 Pay · F10 M-Pesa · Esc Clear
        </p>
      </Card>
      <ReceiptDialog sale={receipt} onClose={() => setReceipt(null)} />
    </div>
  );
}
