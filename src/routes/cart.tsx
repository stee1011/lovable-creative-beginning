import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, Minus, Plus, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { StoreLayout } from "@/components/layout/StoreLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { productImages } from "@/mocks/images";
import { totals, useDemo } from "@/store/demo-store";
import { http } from "@/services/api/client";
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
  const [fulfillment, setFulfillment] = useState<"delivery" | "pickup">("delivery");
  const deliveryFee = fulfillment === "delivery" ? 1500 : 0;
  const [stkStatus, setStkStatus] = useState<"idle" | "pending" | "success" | "failed">("idle");
  const [stkCheckoutRequestId, setStkCheckoutRequestId] = useState("");
  const [stkReceipt, setStkReceipt] = useState("");
  const [stkError, setStkError] = useState("");
  const pollRef = useRef<number | null>(null);
  const t = totals(data.cart);
  const img = (id: string) => {
    const p = data.products.find((x) => x.id === id);
    return p ? productImages[p.imageKey] : "";
  };

  // Poll the M-Pesa callback result while an STK push is pending.
  useEffect(() => {
    if (stkStatus !== "pending" || !stkCheckoutRequestId) return;
    let attempts = 0;
    const interval = setInterval(async () => {
      attempts += 1;
      try {
        const res = await http<{
          data: {
            status: string;
            resultCode: string;
            resultDesc: string;
            mpesaReceiptNumber: string;
          };
        }>(`/mpesa/stkpush?checkoutRequestId=${encodeURIComponent(stkCheckoutRequestId)}`);
        const status = res.data.status;
        if (status === "Success") {
          setStkStatus("success");
          setStkReceipt(res.data.mpesaReceiptNumber);
          setPlaced(
            actions.placeOrder({
              ...form,
              address: fulfillment === "delivery" ? form.address : "Store pickup",
              payment,
              deliveryFee,
            }),
          );
          clearInterval(interval);
        } else if (status === "Failed") {
          setStkStatus("failed");
          clearInterval(interval);
        }
      } catch {
        // Keep polling while the backend resolves the callback.
      }
      if (attempts >= 45) {
        // ~2.5 minutes max wait
        clearInterval(interval);
        if (stkStatus === "pending") setStkStatus("failed");
      }
    }, 3000);
    return () => clearInterval(interval);
  }, [stkStatus, stkCheckoutRequestId, form, payment, fulfillment, deliveryFee]);

  if (placed)
    return (
      <StoreLayout>
        <div className="mx-auto max-w-lg px-4 py-24 text-center">
          <CheckCircle2 className="mx-auto h-14 w-14 text-success" />
          <h1 className="mt-4 text-3xl font-bold">Demo order {placed.id} created</h1>
          <p className="mt-3 text-muted-foreground">
            This is a demonstration — no payment was taken and no delivery or pickup will be
            arranged. Staff can see this order in the Sales dashboard.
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
                      disabled={stkStatus === "pending"}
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
                      disabled={stkStatus === "pending"}
                      onClick={() => actions.setCartQty(c.productId, c.qty + 1)}
                    >
                      <Plus className="h-3 w-3" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8"
                      aria-label="Remove"
                      disabled={stkStatus === "pending"}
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
              <div>
                {stkStatus && (
                  <div className="mb-3 p-3 rounded bg-muted/50 text-sm">
                    {stkStatus === "pending" && (
                      <p className="text-muted-foreground">
                        STK Push sent — enter your M-Pesa PIN to complete the payment.
                      </p>
                    )}
                    {stkStatus === "success" && (
                      <p className="text-success">
                        M-Pesa payment received — receipt: <strong>{stkReceipt}</strong>
                      </p>
                    )}
                    {stkStatus === "failed" && (
                      <p className="text-destructive">M-Pesa payment failed. Please try again.</p>
                    )}
                    {stkError && <p className="text-destructive mt-1">{stkError}</p>}
                  </div>
                )}
              </div>
              <form
                className="space-y-3"
                onSubmit={async (e) => {
                  e.preventDefault();
                  setStkError("");
                  const amount = Math.round(t.gross + deliveryFee);
                  if (payment === "M-Pesa") {
                    setStkStatus("pending");
                    setStkReceipt("");
                    try {
                      const res = await http<{
                        data: {
                          checkoutRequestId: string;
                          merchantRequestId: string;
                          customerMessage: string;
                          responseCode: string;
                        };
                      }>("/mpesa/stkpush", {
                        method: "POST",
                        body: JSON.stringify({
                          phone: form.phone,
                          amount,
                          reference: "NYUNDO",
                          description: "Hardware purchase",
                        }),
                      });
                      setStkCheckoutRequestId(res.data.checkoutRequestId);
                    } catch (err) {
                      setStkStatus("failed");
                      setStkError(
                        err instanceof Error ? err.message : "Failed to start M-Pesa payment.",
                      );
                    }
                  } else {
                    setPlaced(
                      actions.placeOrder({
                        ...form,
                        address: fulfillment === "delivery" ? form.address : "Store pickup",
                        payment,
                        deliveryFee,
                      }),
                    );
                  }
                }}
              >
                <div>
                  <Label htmlFor="n">Full name</Label>
                  <Input
                    id="n"
                    required
                    disabled={stkStatus === "pending"}
                    value={form.customerName}
                    onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="p">Phone</Label>
                  <Input
                    id="p"
                    required
                    disabled={stkStatus === "pending"}
                    placeholder="07XX XXX XXX"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Delivery option</Label>
                  <RadioGroup
                    value={fulfillment}
                    aria-label="Delivery option"
                    disabled={stkStatus === "pending"}
                    onValueChange={(value) => {
                      if (value === "delivery" || value === "pickup") setFulfillment(value);
                    }}
                    className="pt-1"
                  >
                    <div className="flex items-center gap-2">
                      <RadioGroupItem value="delivery" id="home-delivery" />
                      <Label htmlFor="home-delivery">Home delivery ({formatKES(1500)})</Label>
                    </div>
                    <div className="flex items-center gap-2">
                      <RadioGroupItem value="pickup" id="store-pickup" />
                      <Label htmlFor="store-pickup">Store pickup (Free)</Label>
                    </div>
                  </RadioGroup>
                </div>
                {fulfillment === "delivery" ? (
                  <div>
                    <Label htmlFor="a">Delivery address</Label>
                    <Input
                      id="a"
                      required
                      disabled={stkStatus === "pending"}
                      value={form.address}
                      onChange={(e) => setForm({ ...form, address: e.target.value })}
                    />
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    Collect your order from the store. No delivery fee applies.
                  </p>
                )}
                <Label>Payment method</Label>
                <RadioGroup
                  value={payment}
                  aria-label="Payment method"
                  disabled={stkStatus === "pending"}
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
                    <span>{deliveryFee ? formatKES(deliveryFee) : "Free"}</span>
                  </div>
                  <div className="flex justify-between pt-2 text-base font-bold">
                    <span>Total</span>
                    <span>{formatKES(t.gross + deliveryFee)}</span>
                  </div>
                </div>
                <Button
                  type="submit"
                  className="w-full"
                  size="lg"
                  disabled={stkStatus === "pending"}
                >
                  {stkStatus === "pending" ? "Waiting for M-Pesa..." : "Place demo order"}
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
