import { createFileRoute } from "@tanstack/react-router";
import { Clock, Inbox, MessageSquarePlus, CheckCircle2 } from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";
import { useDemo } from "@/store/demo-store";
import type { Ticket, TicketStatus } from "@/types";
import { formatDateTime } from "@/utils/format";

export const Route = createFileRoute("/dashboard/support")({ component: Support });

function NewTicket() {
  const { actions } = useDemo();
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({
    customerName: "",
    subject: "",
    message: "",
    priority: "Medium" as Ticket["priority"],
    channel: "Phone" as Ticket["channel"],
  });
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <MessageSquarePlus className="h-4 w-4" />
          Log ticket
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New support ticket</DialogTitle>
        </DialogHeader>
        <form
          className="grid gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            actions.addTicket(f);
            toast.success("Demo ticket logged");
            setOpen(false);
          }}
        >
          <div>
            <Label htmlFor="t-c">Customer</Label>
            <Input
              id="t-c"
              required
              value={f.customerName}
              onChange={(e) => setF({ ...f, customerName: e.target.value })}
            />
          </div>
          <div>
            <Label htmlFor="t-s">Subject</Label>
            <Input
              id="t-s"
              required
              value={f.subject}
              onChange={(e) => setF({ ...f, subject: e.target.value })}
            />
          </div>
          <div>
            <Label htmlFor="t-m">Details</Label>
            <Textarea
              id="t-m"
              value={f.message}
              onChange={(e) => setF({ ...f, message: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Select
              value={f.priority}
              onValueChange={(v) => setF({ ...f, priority: v as Ticket["priority"] })}
            >
              <SelectTrigger aria-label="Priority">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {["Low", "Medium", "High"].map((p) => (
                  <SelectItem key={p} value={p}>
                    {p}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={f.channel}
              onValueChange={(v) => setF({ ...f, channel: v as Ticket["channel"] })}
            >
              <SelectTrigger aria-label="Channel">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {["Phone", "WhatsApp", "Email", "Walk-in"].map((p) => (
                  <SelectItem key={p} value={p}>
                    {p}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button type="submit">Save ticket</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function Support() {
  const { data, actions } = useDemo();
  const cols: TicketStatus[] = ["Open", "In Progress", "Resolved"];
  return (
    <div>
      <PageHeader
        title="Customer Support"
        subtitle="Tickets from phone, WhatsApp, email and walk-ins (sample data)"
        actions={<NewTicket />}
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Open"
          value={String(data.tickets.filter((t) => t.status === "Open").length)}
          icon={Inbox}
          tone="warn"
        />
        <StatCard
          label="In progress"
          value={String(data.tickets.filter((t) => t.status === "In Progress").length)}
          icon={Clock}
        />
        <StatCard
          label="Resolved"
          value={String(data.tickets.filter((t) => t.status === "Resolved").length)}
          icon={CheckCircle2}
          tone="good"
        />
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        {cols.map((col) => (
          <div key={col} className="rounded-xl border border-border bg-card p-3 shadow-sm">
            <h3 className="mb-3 px-1 text-sm font-semibold">{col}</h3>
            <div className="space-y-3">
              {data.tickets
                .filter((t) => t.status === col)
                .map((t) => (
                  <Card key={t.id} className="space-y-2 p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-muted-foreground">
                        {t.id} · {t.channel}
                      </span>
                      <StatusBadge status={t.priority} />
                    </div>
                    <p className="font-medium leading-snug">{t.subject}</p>
                    <p className="text-sm text-muted-foreground">{t.message}</p>
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <span className="truncate text-xs">
                        {t.customerName} · {formatDateTime(t.date)}
                      </span>
                      {col !== "Resolved" && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            actions.setTicketStatus(
                              t.id,
                              col === "Open" ? "In Progress" : "Resolved",
                            );
                            toast.success("Ticket updated");
                          }}
                        >
                          {col === "Open" ? "Start" : "Resolve"}
                        </Button>
                      )}
                    </div>
                  </Card>
                ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
