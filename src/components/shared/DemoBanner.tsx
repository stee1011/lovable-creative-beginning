import { FlaskConical } from "lucide-react";
export function DemoBanner() {
  return (
    <div className="flex items-center justify-center gap-2 bg-secondary px-4 py-1.5 text-center text-xs text-secondary-foreground">
      <FlaskConical className="h-3.5 w-3.5 shrink-0 text-primary" />
      <span>Demonstration mode — all products, prices and records are sample data. No real payments or orders are processed.</span>
    </div>
  );
}
