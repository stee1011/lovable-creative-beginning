import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, FlaskConical, History, Send, ShieldAlert, XCircle } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { PageHeader, StatCard } from "@/components/shared/ui-bits";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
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
import { useDemo } from "@/store/demo-store";
import type { Sale } from "@/types";
import { formatDateTime, formatKES } from "@/utils/format";

export const Route = createFileRoute("/dashboard/etims")({ component: EtimsSandbox });

type Scenario = "normal" | "invalid-pin" | "missing-item-code";
type SandboxRun = {
  id: string;
  invoiceId: string;
  submittedAt: string;
  status: "SIGNED" | "FAILED";
  reference: string | null;
  message: string;
  payload: Record<string, unknown>;
};

const HISTORY_KEY = "nyundo.etims-sandbox.v1";
const scenarios: { value: Scenario; label: string }[] = [
  { value: "normal", label: "Normal response" },
  { value: "invalid-pin", label: "Reject — invalid buyer PIN" },
  { value: "missing-item-code", label: "Reject — missing item code" },
];

function createPayload(sale: Sale, buyerPin: string) {
  return {
    sourceInvoiceId: sale.id,
    transactionDate: sale.date,
    branch: sale.branch,
    buyerPin: buyerPin || null,
    paymentMethod: sale.method,
    currency: "KES",
    totals: {
      net: sale.subtotal,
      vat: sale.vat,
      gross: sale.total,
    },
    items: sale.items.map((item) => ({
      productId: item.productId,
      description: item.name,
      quantity: item.qty,
      unitPrice: item.price,
      grossAmount: item.qty * item.price,
    })),
  };
}

function EtimsSandbox() {
  const { data } = useDemo();
  const [selectedId, setSelectedId] = useState(data.sales[0]?.id ?? "");
  const [buyerPin, setBuyerPin] = useState("");
  const [scenario, setScenario] = useState<Scenario>("normal");
  const [runs, setRuns] = useState<SandboxRun[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const selectedSale = data.sales.find((sale) => sale.id === selectedId);
  const payload = useMemo(
    () => (selectedSale ? createPayload(selectedSale, buyerPin.trim().toUpperCase()) : null),
    [selectedSale, buyerPin],
  );
  const signedCount = runs.filter((run) => run.status === "SIGNED").length;
  const failedCount = runs.length - signedCount;

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(HISTORY_KEY);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (Array.isArray(parsed)) setRuns(parsed as SandboxRun[]);
      }
    } catch {
      toast.error("Could not restore eTIMS sandbox history.");
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(HISTORY_KEY, JSON.stringify(runs));
    } catch {
      toast.error("Could not save eTIMS sandbox history.");
    }
  }, [hydrated, runs]);

  const runSimulation = () => {
    if (!selectedSale || !payload) {
      toast.error("Select an invoice before running the sandbox.");
      return;
    }

    const invalidPin =
      buyerPin.trim() !== "" && !/^[A-Z]\d{9}[A-Z]$/.test(buyerPin.trim().toUpperCase());
    const failure =
      scenario === "invalid-pin" || (scenario === "normal" && invalidPin)
        ? "Buyer PIN is invalid. Use the format A123456789B."
        : scenario === "missing-item-code"
          ? "Item tax code is missing. Configure a tax code before submission."
          : null;
    const submittedAt = new Date().toISOString();
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const reference = failure
      ? null
      : `SIM-${submittedAt.replace(/\D/g, "").slice(0, 14)}-${selectedSale.id.slice(-6)}`;
    const run: SandboxRun = {
      id,
      invoiceId: selectedSale.id,
      submittedAt,
      status: failure ? "FAILED" : "SIGNED",
      reference,
      message: failure ?? "Sandbox invoice accepted. No official tax invoice was issued.",
      payload,
    };

    setRuns((previous) => [run, ...previous]);
    toast[failure ? "error" : "success"](
      failure ? "Sandbox validation rejected" : "Sandbox simulation accepted",
      {
        description: run.message,
      },
    );
  };

  return (
    <div>
      <PageHeader
        title="eTIMS Sandbox"
        subtitle="Test invoice payloads and simulated responses without sending data to KRA."
      />

      <Card className="mb-6 flex items-start gap-3 border-warning/40 bg-warning/5 p-4">
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-warning" />
        <div>
          <p className="font-semibold">Local simulation only</p>
          <p className="mt-1 text-sm text-muted-foreground">
            This sandbox does not connect to KRA eTIMS, transmit invoices, or issue official
            receipts. Runs and history are stored only in this browser.
          </p>
        </div>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Sandbox runs" value={String(runs.length)} icon={FlaskConical} />
        <StatCard
          label="Accepted simulations"
          value={String(signedCount)}
          icon={CheckCircle2}
          tone="good"
        />
        <StatCard
          label="Rejected simulations"
          value={String(failedCount)}
          icon={XCircle}
          tone={failedCount ? "warn" : "default"}
        />
        <StatCard label="Invoices available" value={String(data.sales.length)} icon={History} />
      </div>

      <div className="mt-6 grid items-start gap-6 xl:grid-cols-2">
        <Card className="space-y-5 p-6">
          <div>
            <h2 className="font-semibold">Run a test submission</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Choose a recorded sale and exercise a sample response scenario.
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="etims-invoice">Source invoice</Label>
            <Select value={selectedId} onValueChange={setSelectedId}>
              <SelectTrigger id="etims-invoice" aria-label="Source invoice">
                <SelectValue placeholder="Select an invoice" />
              </SelectTrigger>
              <SelectContent>
                {data.sales.map((sale) => (
                  <SelectItem key={sale.id} value={sale.id}>
                    {sale.id} · {sale.customerName} · {formatKES(sale.total)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="etims-buyer-pin">Buyer KRA PIN (optional)</Label>
            <Input
              id="etims-buyer-pin"
              value={buyerPin}
              onChange={(event) => setBuyerPin(event.target.value)}
              placeholder="A123456789B"
              autoCapitalize="characters"
            />
            <p className="text-xs text-muted-foreground">
              The sample validator checks the format only; it does not verify a PIN with KRA.
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="etims-scenario">Response scenario</Label>
            <Select
              value={scenario}
              onValueChange={(value) => {
                const selectedScenario = scenarios.find((option) => option.value === value);
                if (selectedScenario) setScenario(selectedScenario.value);
              }}
            >
              <SelectTrigger id="etims-scenario" aria-label="Response scenario">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {scenarios.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button onClick={runSimulation} disabled={!selectedSale}>
            <Send className="h-4 w-4" />
            Run sandbox simulation
          </Button>
          {!data.sales.length && (
            <p className="text-sm text-muted-foreground">
              No sales are available. Record a sale first, then return to test it here.
            </p>
          )}
        </Card>

        <Card className="overflow-hidden">
          <div className="border-b p-5">
            <h2 className="font-semibold">Sample request payload</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Illustrative application data, not an official KRA API schema.
            </p>
          </div>
          <pre className="max-h-[28rem] overflow-auto bg-muted/40 p-5 text-xs leading-relaxed">
            <code>
              {payload
                ? JSON.stringify(payload, null, 2)
                : "Select an invoice to preview its payload."}
            </code>
          </pre>
        </Card>
      </div>

      <Card className="mt-6 overflow-hidden p-0">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b p-5">
          <div>
            <h2 className="font-semibold">Recent sandbox responses</h2>
            <p className="mt-1 text-sm text-muted-foreground">Saved in this browser only.</p>
          </div>
          {runs.length > 0 && (
            <Button variant="outline" size="sm" onClick={() => setRuns([])}>
              Clear history
            </Button>
          )}
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Source invoice</TableHead>
              <TableHead>Run time</TableHead>
              <TableHead>Result</TableHead>
              <TableHead>Sandbox reference</TableHead>
              <TableHead>Response</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {runs.slice(0, 25).map((run) => (
              <TableRow key={run.id}>
                <TableCell className="font-medium">{run.invoiceId}</TableCell>
                <TableCell className="whitespace-nowrap">
                  {formatDateTime(run.submittedAt)}
                </TableCell>
                <TableCell>
                  <Badge variant={run.status === "SIGNED" ? "success" : "destructive"}>
                    {run.status === "SIGNED" ? "Accepted (simulated)" : "Rejected (simulated)"}
                  </Badge>
                </TableCell>
                <TableCell>{run.reference ?? "—"}</TableCell>
                <TableCell className="max-w-sm text-sm text-muted-foreground">
                  {run.message}
                </TableCell>
              </TableRow>
            ))}
            {runs.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                  No simulations yet. Run a test submission to see its response here.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
