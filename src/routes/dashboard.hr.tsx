import { createFileRoute } from "@tanstack/react-router";
import { Banknote, CalendarOff, UserPlus, Users } from "lucide-react";
import { useState } from "react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { toast } from "sonner";
import { ChartCard, PageHeader, StatCard, StatusBadge } from "@/components/shared/ui-bits";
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
import type { Employee } from "@/types";
import { formatDate, formatKES } from "@/utils/format";
export const Route = createFileRoute("/dashboard/hr")({ component: HR });
function AddEmployee() {
  const { actions } = useDemo();
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({
    name: "",
    title: "",
    department: "Sales",
    phone: "",
    email: "",
    salary: 45000,
    status: "Probation" as Employee["status"],
    branch: "Nairobi HQ",
  });
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <UserPlus className="h-4 w-4" />
          Add employee
        </Button>
      </DialogTrigger>{" "}
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New employee</DialogTitle>
        </DialogHeader>{" "}
        <form
          className="grid grid-cols-2 gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            actions.addEmployee(f);
            toast.success("Demo employee added");
            setOpen(false);
          }}
        >
          {" "}
          {(["name", "title", "phone", "email"] as const).map((k) => (
            <div key={k}>
              <Label htmlFor={`e-${k}`} className="capitalize">
                {k}
              </Label>
              <Input
                id={`e-${k}`}
                required
                value={f[k]}
                onChange={(e) => setF({ ...f, [k]: e.target.value })}
              />
            </div>
          ))}{" "}
          <div>
            <Label htmlFor="e-sal">Monthly salary</Label>
            <Input
              id="e-sal"
              type="number"
              value={f.salary}
              onChange={(e) => setF({ ...f, salary: Number(e.target.value) })}
            />
          </div>{" "}
          <div>
            <Label>Branch</Label>
            <Select value={f.branch} onValueChange={(v) => setF({ ...f, branch: v })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {["Nairobi HQ", "Thika", "Nakuru"].map((b) => (
                  <SelectItem key={b} value={b}>
                    {b}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>{" "}
          <Button type="submit" className="col-span-2">
            Save
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
function HR() {
  const { data, actions } = useDemo();
  const payroll = data.employees.reduce((s, e) => s + e.salary, 0);
  const byDept = Object.entries(
    data.employees.reduce<Record<string, number>>(
      (a, e) => ({ ...a, [e.department]: (a[e.department] ?? 0) + 1 }),
      {},
    ),
  ).map(([name, count]) => ({ name, count }));
  return (
    <div>
      {" "}
      <PageHeader
        title="HR & Staff"
        subtitle="Team, payroll and leave (sample records)"
        actions={<AddEmployee />}
      />{" "}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {" "}
        <StatCard label="Employees" value={String(data.employees.length)} icon={Users} />{" "}
        <StatCard label="Monthly gross payroll" value={formatKES(payroll)} icon={Banknote} />{" "}
        <StatCard
          label="On leave"
          value={String(data.employees.filter((e) => e.status === "On Leave").length)}
          icon={CalendarOff}
        />{" "}
        <StatCard
          label="On probation"
          value={String(data.employees.filter((e) => e.status === "Probation").length)}
          icon={UserPlus}
        />{" "}
      </div>{" "}
      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        {" "}
        <Card className="p-0 xl:col-span-2">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employee</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Branch</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead className="text-right">Salary</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>{" "}
            <TableBody>
              {data.employees.map((e) => (
                <TableRow key={e.id}>
                  <TableCell>
                    <p className="font-medium">{e.name}</p>
                    <p className="text-xs text-muted-foreground">{e.title}</p>
                  </TableCell>
                  <TableCell>{e.department}</TableCell>
                  <TableCell>{e.branch}</TableCell>
                  <TableCell>{formatDate(e.joined)}</TableCell>
                  <TableCell className="text-right">{formatKES(e.salary)}</TableCell>{" "}
                  <TableCell>
                    <Select
                      value={e.status}
                      onValueChange={(v) => {
                        actions.setEmployeeStatus(e.id, v as Employee["status"]);
                        toast.success(`${e.name}: ${v}`);
                      }}
                    >
                      <SelectTrigger
                        className="h-8 w-32 border-0 p-0 shadow-none"
                        aria-label="Status"
                      >
                        <StatusBadge status={e.status} />
                      </SelectTrigger>
                      <SelectContent>
                        {["Active", "On Leave", "Probation"].map((s) => (
                          <SelectItem key={s} value={s}>
                            {s}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>{" "}
        <ChartCard title="Headcount by department">
          <div className="h-80">
            <ResponsiveContainer>
              <BarChart data={byDept} layout="vertical">
                <XAxis type="number" hide />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={110}
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip />
                <Bar dataKey="count" fill="var(--chart-1)" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>{" "}
      </div>{" "}
    </div>
  );
}
