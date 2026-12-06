import { createFileRoute } from "@tanstack/react-router";
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Clock3,
  MapPin,
  Navigation,
  PackageCheck,
  Truck,
  Weight,
} from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";
import type { DeliveryNote } from "@/types";
import { PageHeader, StatCard, StatusBadge } from "@/components/shared/ui-bits";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useDemo } from "@/store/demo-store";

export const Route = createFileRoute("/dashboard/delivery")({ component: Delivery });

const columns: DeliveryNote["status"][] = ["Ready", "In transit", "Delivered", "Exception"];

function DeliveryCard({
  note,
  driverView,
  onDispatch,
  onReassign,
  onStart,
  onPOD,
}: {
  note: DeliveryNote;
  driverView: boolean;
  onDispatch: (id: string) => void;
  onReassign: (id: string) => void;
  onStart: (id: string) => void;
  onPOD: (id: string) => void;
}) {
  const overCapacity = note.weightKg > note.capacityKg;
  return (
    <Card className="space-y-3 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-semibold">{note.id}</p>
          <p className="text-xs text-muted-foreground">{note.invoice}</p>
        </div>
        <StatusBadge status={note.status} />
      </div>
      <div>
        <p className="text-sm font-medium">{note.customer}</p>
        <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
          <MapPin className="h-3.5 w-3.5 shrink-0" />
          {note.site} · {note.county}
        </p>
      </div>
      <div className="grid grid-cols-2 gap-2 text-xs">
        <p className="text-muted-foreground">{note.items} line items</p>
        <p className="text-right text-muted-foreground">ETA {note.eta}</p>
        <p className="flex items-center gap-1 text-muted-foreground">
          <Weight className="h-3.5 w-3.5" />
          {note.weightKg.toLocaleString()} / {note.capacityKg.toLocaleString()} kg
        </p>
        <p className="text-right text-muted-foreground">{note.vehicle}</p>
      </div>
      {overCapacity && (
        <p className="flex items-center gap-1 rounded-md bg-destructive/10 p-2 text-xs text-destructive">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
          Load exceeds vehicle capacity. Reassign before dispatch.
        </p>
      )}
      {note.recipient && <p className="text-xs text-success">Received by {note.recipient}</p>}
      {note.status === "Ready" && !driverView && (
        <Button
          size="sm"
          className="w-full"
          disabled={overCapacity}
          onClick={() => onDispatch(note.id)}
        >
          <Truck className="h-4 w-4" />
          Assign & dispatch
        </Button>
      )}
      {note.status === "Exception" && overCapacity && !driverView && (
        <Button size="sm" variant="outline" className="w-full" onClick={() => onReassign(note.id)}>
          Reassign to larger vehicle
        </Button>
      )}
      {driverView && note.status === "Ready" && (
        <Button size="sm" className="w-full" onClick={() => onStart(note.id)}>
          <Navigation className="h-4 w-4" />
          Start trip
        </Button>
      )}
      {driverView && note.status === "In transit" && (
        <Button size="sm" className="w-full" onClick={() => onPOD(note.id)}>
          <PackageCheck className="h-4 w-4" />
          Capture proof of delivery
        </Button>
      )}
    </Card>
  );
}

function Delivery() {
  const { data, actions } = useDemo();
  const [podId, setPodId] = useState<string | null>(null);
  const [recipient, setRecipient] = useState("");
  const [recipientPhone, setRecipientPhone] = useState("");
  const [signatureName, setSignatureName] = useState("");
  const driverView = data.user?.role === "driver";
  const visibleNotes = useMemo(
    () =>
      data.deliveries.filter((note) => {
        if (driverView) return note.driver === data.user?.name;
        if (data.user?.branch === "All branches") return true;
        return note.branch === data.user?.branch;
      }),
    [data.deliveries, data.user?.branch, data.user?.name, driverView],
  );
  const selectedNote = data.deliveries.find((note) => note.id === podId);
  const delivered = visibleNotes.filter((note) => note.status === "Delivered").length;
  const inTransit = visibleNotes.filter((note) => note.status === "In transit").length;
  const exceptions = visibleNotes.filter((note) => note.status === "Exception").length;

  const savePOD = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!podId || !recipient.trim() || !recipientPhone.trim() || !signatureName.trim()) return;
    actions.captureDeliveryPOD(podId, {
      recipient: recipient.trim(),
      recipientPhone: recipientPhone.trim(),
      signatureName: signatureName.trim(),
    });
    setPodId(null);
    setRecipient("");
    setRecipientPhone("");
    setSignatureName("");
    toast.success("Proof of delivery saved");
  };

  return (
    <div>
      <PageHeader
        title={driverView ? "My delivery trips" : "Delivery & dispatch"}
        subtitle={
          driverView
            ? "Assigned delivery notes and proof-of-delivery capture"
            : "Dispatch board, vehicle capacity checks and delivery status"
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Ready to dispatch"
          value={String(visibleNotes.filter((note) => note.status === "Ready").length)}
          icon={ClipboardList}
          tone="navy"
        />
        <StatCard label="In transit" value={String(inTransit)} icon={Truck} tone="teal" />
        <StatCard
          label="Delivered today"
          value={String(delivered)}
          icon={CheckCircle2}
          tone="good"
        />
        <StatCard
          label="Exceptions"
          value={String(exceptions)}
          icon={AlertTriangle}
          tone={exceptions ? "warn" : "default"}
        />
      </div>

      {driverView ? (
        <section className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visibleNotes.length ? (
            visibleNotes.map((note) => (
              <DeliveryCard
                key={note.id}
                note={note}
                driverView
                onDispatch={() => undefined}
                onReassign={() => undefined}
                onStart={(id) => {
                  actions.updateDelivery(id, { status: "In transit" });
                  toast.success("Trip started");
                }}
                onPOD={setPodId}
              />
            ))
          ) : (
            <Card className="p-8 text-center text-sm text-muted-foreground md:col-span-2 xl:col-span-3">
              No delivery trips are assigned to this driver.
            </Card>
          )}
        </section>
      ) : (
        <section className="mt-6">
          <div className="mb-3 flex items-center gap-2 text-sm text-muted-foreground">
            <Clock3 className="h-4 w-4" />
            Dispatch board · capacity is checked before a trip can leave the yard
          </div>
          <div className="grid gap-4 xl:grid-cols-4">
            {columns.map((status) => {
              const columnNotes = visibleNotes.filter((note) => note.status === status);
              return (
                <section key={status} aria-label={`${status} delivery notes`}>
                  <div className="mb-3 flex items-center justify-between">
                    <h2 className="text-sm font-semibold">{status}</h2>
                    <span className="rounded-full bg-muted px-2 py-0.5 text-xs">
                      {columnNotes.length}
                    </span>
                  </div>
                  <div className="space-y-3">
                    {columnNotes.length ? (
                      columnNotes.map((note) => (
                        <DeliveryCard
                          key={note.id}
                          note={note}
                          driverView={false}
                          onDispatch={(id) => {
                            const dispatchNote = data.deliveries.find((item) => item.id === id);
                            if (!dispatchNote) return;
                            if (dispatchNote.weightKg > dispatchNote.capacityKg) {
                              toast.error("Vehicle capacity exceeded");
                              return;
                            }
                            actions.updateDelivery(id, {
                              status: "In transit",
                              driver:
                                dispatchNote.driver === "Unassigned"
                                  ? "Collins Barasa"
                                  : dispatchNote.driver,
                            });
                            toast.success(`${id} assigned and dispatched`);
                          }}
                          onReassign={(id) => {
                            actions.updateDelivery(id, {
                              status: "Ready",
                              vehicle: "KDA 624P",
                              capacityKg: 5000,
                            });
                            toast.success(`${id} reassigned`);
                          }}
                          onStart={() => undefined}
                          onPOD={setPodId}
                        />
                      ))
                    ) : (
                      <p className="rounded-lg border border-dashed p-4 text-center text-xs text-muted-foreground">
                        No notes in this status.
                      </p>
                    )}
                  </div>
                </section>
              );
            })}
          </div>
        </section>
      )}

      <Dialog
        open={podId !== null}
        onOpenChange={(open) => {
          if (!open) setPodId(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Proof of delivery · {selectedNote?.id}</DialogTitle>
          </DialogHeader>
          <form className="grid gap-4" onSubmit={savePOD}>
            <p className="text-sm text-muted-foreground">
              Delivery to {selectedNote?.site}. Complete the recipient details to record this trip
              as delivered.
            </p>
            <div className="grid gap-2">
              <Label htmlFor="pod-recipient">Recipient name</Label>
              <Input
                id="pod-recipient"
                required
                value={recipient}
                onChange={(event) => setRecipient(event.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="pod-phone">Recipient phone</Label>
              <Input
                id="pod-phone"
                required
                inputMode="tel"
                value={recipientPhone}
                onChange={(event) => setRecipientPhone(event.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="pod-signature">Signature name</Label>
              <Input
                id="pod-signature"
                required
                value={signatureName}
                onChange={(event) => setSignatureName(event.target.value)}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              OTP verification, photo evidence, GPS stamps and offline sync require the production
              driver app and are not simulated here.
            </p>
            <Button type="submit">
              <CheckCircle2 className="h-4 w-4" />
              Confirm delivery
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
