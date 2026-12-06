import { createFileRoute } from "@tanstack/react-router";
import { Search, UserPlus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/ui-bits";
import { Badge } from "@/components/ui/badge";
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
import { useDemo } from "@/store/demo-store";
import type { CustomerType } from "@/types";
import { exportCsv, formatDate, formatKES } from "@/utils/format";
export const Route = createFileRoute("/dashboard/customers")({ component: Customers });
function Customers() {
  const { data, actions } = useDemo();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({
    name: "",
    phone: "",
    email: "",
    county: "Nairobi",
    type: "Retail" as CustomerType,
  });
  const list = data.customers.filter((c) =>
    `${c.name} ${c.phone} ${c.county}`.toLowerCase().includes(q.toLowerCase()),
  );
  return (
    <div>
      {" "}
      <PageHeader
        title="Customers"
        subtitle={`${data.customers.length} sample customer accounts`}
        actions={
          <>
            {" "}
            <Button
              variant="outline"
              onClick={() =>
                exportCsv(
                  "nyundo-customers-demo.csv",
                  data.customers.map((c) => ({
                    Name: c.name,
                    Phone: c.phone,
                    Type: c.type,
                    County: c.county,
                    Balance: c.balance,
                    Spent: c.totalSpent,
                  })),
                )
              }
            >
              Export
            </Button>{" "}
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button>
                  <UserPlus className="h-4 w-4" />
                  Add customer
                </Button>
              </DialogTrigger>{" "}
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>New customer</DialogTitle>
                </DialogHeader>{" "}
                <form
                  className="grid gap-3"
                  onSubmit={(e) => {
                    e.preventDefault();
                    actions.addCustomer(f);
                    toast.success("Demo customer added");
                    setOpen(false);
                    setF({ ...f, name: "", phone: "", email: "" });
                  }}
                >
                  {" "}
                  {(["name", "phone", "email", "county"] as const).map((k) => (
                    <div key={k}>
                      <Label htmlFor={`c-${k}`} className="capitalize">
                        {k}
                      </Label>
                      <Input
                        id={`c-${k}`}
                        required={k !== "email"}
                        value={f[k]}
                        onChange={(e) => setF({ ...f, [k]: e.target.value })}
                      />
                    </div>
                  ))}{" "}
                  <div>
                    <Label>Type</Label>
                    <Select
                      value={f.type}
                      onValueChange={(v) => setF({ ...f, type: v as CustomerType })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {["Retail", "Contractor", "Wholesale"].map((t) => (
                          <SelectItem key={t} value={t}>
                            {t}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>{" "}
                  <Button type="submit">Save customer</Button>
                </form>
              </DialogContent>
            </Dialog>
          </>
        }
      />{" "}
      <Card className="p-0">
        {" "}
        <div className="border-b p-3">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search customers"
              className="pl-9"
              aria-label="Search customers"
            />
          </div>
        </div>{" "}
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Customer</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>County</TableHead>
              <TableHead>Since</TableHead>
              <TableHead className="text-right">Lifetime spend</TableHead>
              <TableHead className="text-right">Balance due</TableHead>
            </TableRow>
          </TableHeader>{" "}
          <TableBody>
            {list.map((c) => (
              <TableRow key={c.id}>
                <TableCell>
                  <p className="font-medium">{c.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {c.phone} · {c.email}
                  </p>
                </TableCell>
                <TableCell>
                  <Badge variant="secondary">{c.type}</Badge>
                </TableCell>
                <TableCell>{c.county}</TableCell>
                <TableCell>{formatDate(c.joined)}</TableCell>
                <TableCell className="text-right">{formatKES(c.totalSpent)}</TableCell>
                <TableCell
                  className={c.balance ? "text-right font-semibold text-destructive" : "text-right"}
                >
                  {formatKES(c.balance)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>{" "}
      </Card>{" "}
    </div>
  );
}
