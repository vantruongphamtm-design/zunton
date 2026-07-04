"use client";

import { useActionState } from "react";
import { createPayrollAction } from "@/modules/hr/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Employee = { id: string; fullName: string; employeeCode: string };

export function CreatePayrollForm({ employees }: { employees: Employee[] }) {
  const [state, formAction, pending] = useActionState(createPayrollAction, undefined);

  return (
    <form action={formAction} className="flex max-w-md flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="employeeId">Employee</Label>
        <Select name="employeeId">
          <SelectTrigger id="employeeId" className="w-full">
            <SelectValue placeholder="Select employee" />
          </SelectTrigger>
          <SelectContent>
            {employees.map((e) => (
              <SelectItem key={e.id} value={e.id}>
                {e.employeeCode} — {e.fullName}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="periodStart">Period start</Label>
        <Input id="periodStart" name="periodStart" type="date" required />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="periodEnd">Period end</Label>
        <Input id="periodEnd" name="periodEnd" type="date" required />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="bonus">Bonus</Label>
        <Input id="bonus" name="bonus" type="number" step="0.01" min="0" defaultValue={0} />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="deductions">Deductions</Label>
        <Input id="deductions" name="deductions" type="number" step="0.01" min="0" defaultValue={0} />
      </div>
      {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
      <Button type="submit" disabled={pending} className="w-fit">
        {pending ? "Saving..." : "Create payroll"}
      </Button>
    </form>
  );
}
