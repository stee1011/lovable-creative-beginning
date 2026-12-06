import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, Minus, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { StoreLayout } from "@/components/layout/StoreLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { productImages } from "@/mocks/images";
import { totals, useDemo } from "@/store/demo-store";
import type { Order } from "@/types";
import { formatKES } from "@/utils/format";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "Your Cart — Nyundo Ltd" },
      { name: "description", content: "Review your cart and place a demo order." },
      { property: "og:title", content: "Cart — Nyundo Ltd" },
      { property: "og:description", content: "Review your cart." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CartPage,
});

function CartPage() {
  const { data, actions } = useDemo();
  const [placed, setPlaced] = useState<Order | null>(null);
  const [form, setForm] = useState({ customerName: "", phone: "", address: "" });
  const [payment, setPayment] = useState<Order["payment"]>("M-Pesa");
  const t = totals(data.cart);
  const img = (id: string) => {
    const p = data.products.find((x) => x.id === id);
    return p ? productImages[p.imageKey] : "";
  };

  if (placed)
    return (
      <StoreLayout>
        <div className="mx-auto max-w-lg px-4 py-24 text-center">
          <CheckCircle2 className="mx-auto h-14 w-14 text-success" />
          <h1 className="mt-4 text-3xl font-bold">Demo order {placed.id} created</h1>
          <p className="mt-3 text-muted-foreground">
            This is a demonstration — no payment was taken and nothing will be delivered. Staff can
            see this order in the Sales dashboard.
          </p>
          <Button asChild className="mt-8">
            <Link to="/shop">Continue shopping</Link>
          </Button>
        </div>
      </StoreLayout>
    );

  return (
    <StoreLayout>
      <div className="mx-auto max-w-6xl px-4 py-10">
        <h1 className="text-3xl font-bold">Your cart</h1>
        {data.cart.length === 0 ? (
          <div className="py-20 text-center">
            <p className="text-muted-foreground">Your cart is empty.</p>
            <Button asChild className="mt-4">
              <Link to="/shop">Browse products</Link>
            </Button>
          </div>
        ) : (
          <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
            <div className="space-y-3">
              {data.cart.map((c) => (
                <Card
                  key={c.productId}
                  className="grid grid-cols-[64px_minmax(0,1fr)_auto] items-center gap-4 p-3"
                >
                  <img
                    src={img(c.productId)}
                    alt=""
                    className="h-16 w-16 rounded-md object-cover"
                  />
                  <div className="min-w-0">
                    <p className="truncate font-medium">{c.name}</p>
                    <p className="text-sm text-muted-foreground">{formatKES(c.price)}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      size="icon"
                      variant="outline"
                      className="h-8 w-8"
                      aria-label="Decrease"
                      onClick={() => actions.setCartQty(c.productId, c.qty - 1)}
                    >
                      <Minus className="h-3 w-3" />
                    </Button>
                    <span className="w-8 text-center text-sm font-semibold">{c.qty}</span>
                    <Button
                      size="icon"
                      variant="outline"
                      className="h-8 w-8"
                      aria-label="Increase"
                      onClick={() => actions.setCartQty(c.productId, c.qty + 1)}
                    >
                      <Plus className="h-3 w-3" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8"
                      aria-label="Remove"
                      onClick={() => actions.setCartQty(c.productId, 0)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
            <Card className="h-fit space-y-4 p-6">
              <h2 className="text-lg font-semibold">Checkout (demo)</h2>
              <form
                className="space-y-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  setPlaced(actions.placeOrder({ ...form, payment }));
                }}
              >
                <div>
                  <Label htmlFor="n">Full name</Label>
                  <Input
                    id="n"
                    required
                    value={form.customerName}
                    onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="p">Phone</Label>
                  <Input
                    id="p"
                    required
                    placeholder="07XX XXX XXX"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="a">Delivery address</Label>
                  <Input
                    id="a"
                    required
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                  />
                </div>
                <RadioGroup
                  value={payment}
                  onValueChange={(v) => setPayment(v as Order["payment"])}
                  className="pt-1"
                >
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="M-Pesa" id="m" />
                    <Label htmlFor="m">M-Pesa (simulated)</Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="Pay on Delivery" id="d" />
                    <Label htmlFor="d">Pay on delivery</Label>
                  </div>
                </RadioGroup>
                <div className="space-y-1 border-t pt-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Subtotal (excl. VAT)</span>
                    <span>{formatKES(t.subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">VAT 16%</span>
                    <span>{formatKES(t.vat)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Delivery</span>
                    <span>{formatKES(1500)}</span>
                  </div>
                  <div className="flex justify-between pt-2 text-base font-bold">
                    <span>Total</span>
                    <span>{formatKES(t.gross + 1500)}</span>
                  </div>
                </div>
                <Button type="submit" className="w-full" size="lg">
                  Place demo order
                </Button>
                <p className="text-center text-xs text-muted-foreground">
                  No real payment will be requested.
                </p>
              </form>
            </Card>
          </div>
        )}
      </div>
    </StoreLayout>
  );
}
