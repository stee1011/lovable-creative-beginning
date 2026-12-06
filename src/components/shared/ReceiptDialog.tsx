import { Printer } from "lucide-react";
import type { Sale } from "@/types";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { LogoMark } from "./Logo";
import { formatDateTime, formatKES } from "@/utils/format";

export function ReceiptDialog({ sale, onClose }: { sale: Sale | null; onClose: () => void }) {
  return (
    <Dialog open={!!sale} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-sm p-6">
        <DialogHeader>
          <DialogTitle>Sample receipt</DialogTitle>
        </DialogHeader>
        {sale && (
          <div className="space-y-3 font-mono text-xs">
            <div className="flex flex-col items-center gap-1 text-center">
              <LogoMark />
              <p className="font-sans text-sm font-bold">NYUNDO LTD</p>
              <p>{sale.branch} · KRA PIN P000DEMO00X</p>
              <p>
                {sale.id} · {formatDateTime(sale.date)}
              </p>
            </div>
            <div className="border-y border-dashed py-2">
              {sale.items.map((i) => (
                <div key={i.productId} className="flex justify-between gap-2">
                  <span className="truncate">
                    {i.qty} × {i.name}
                  </span>
                  <span>{formatKES(i.qty * i.price)}</span>
                </div>
              ))}
            </div>
            {sale.discount > 0 && (
              <div className="flex justify-between">
                <span>Discount</span>
                <span>-{formatKES(sale.discount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Net</span>
              <span>{formatKES(sale.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span>VAT 16%</span>
              <span>{formatKES(sale.vat)}</span>
            </div>
            <div className="flex justify-between text-sm font-bold">
              <span>TOTAL</span>
              <span>{formatKES(sale.total)}</span>
            </div>
            <p>
              Paid by {sale.method} · Served by {sale.cashier}
            </p>
            <p className="rounded bg-muted p-2 text-center font-sans">
              DEMONSTRATION RECEIPT — not a tax document. No real payment processed.
            </p>
          </div>
        )}
        <Button variant="default" onClick={() => window.print()}>
          <Printer className="h-4 w-4" />
          Print
        </Button>
      </DialogContent>
    </Dialog>
  );
}
