import { Trash2 } from "lucide-react";
import { useState } from "react";
import type { LineItem } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useDemo } from "@/store/demo-store";
import { formatKES } from "@/utils/format";

/** Pick products and quantities; used by quotations and purchase orders. */
export function ItemsBuilder({
  items,
  onChange,
  priceFactor = 1,
}: {
  items: LineItem[];
  onChange: (i: LineItem[]) => void;
  priceFactor?: number;
}) {
  const { data } = useDemo();
  const [pid, setPid] = useState("");
  const [qty, setQty] = useState(1);
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-[minmax(0,1fr)_80px_auto] gap-2">
        <Select value={pid} onValueChange={setPid}>
          <SelectTrigger aria-label="Product">
            <SelectValue placeholder="Choose product" />
          </SelectTrigger>
          <SelectContent>
            {data.products.map((p) => (
              <SelectItem key={p.id} value={p.id}>
                {p.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Input
          type="number"
          min={1}
          value={qty}
          onChange={(e) => setQty(Number(e.target.value))}
          aria-label="Quantity"
        />
        <Button
          type="button"
          variant="default"
          onClick={() => {
            const p = data.products.find((x) => x.id === pid);
            if (!p || qty < 1) return;
            onChange([
              ...items.filter((i) => i.productId !== p.id),
              { productId: p.id, name: p.name, qty, price: Math.round(p.price * priceFactor) },
            ]);
            setPid("");
            setQty(1);
          }}
        >
          Add
        </Button>
      </div>
      <ul className="divide-y rounded-md border border-border text-sm">
        {items.length === 0 && <li className="p-3 text-muted-foreground">No items yet.</li>}
        {items.map((i) => (
          <li
            key={i.productId}
            className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-3 p-3"
          >
            <span className="truncate">
              {i.qty} × {i.name}
            </span>
            <span>{formatKES(i.qty * i.price)}</span>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="h-7 w-7"
              aria-label="Remove"
              onClick={() => onChange(items.filter((x) => x.productId !== i.productId))}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </li>
        ))}
      </ul>
    </div>
  );
}
