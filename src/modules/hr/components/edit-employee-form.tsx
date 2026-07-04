"use client";

import { useActionState } from "react";
import { updateEmployeeAction } from "@/modules/hr/actions";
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

type Employee = {
  id: string;
  employeeCode: string;
  fullName: string;
  email: string | null;
  phone: string | null;
  position: string | null;
  department: string | null;
  baseSalary: string;
  hireDate: string;
  status: "ACTIVE" | "ON_LEAVE" | "TERMINATED";
};

export function EditEmployeeForm({ employee }: { employee: Employee }) {
  const [state, formAction, pending] = useActionState(
    updateEmployeeAction.bind(null, employee.id),
    undefined,
  );

  return (
    <form action={formAction} className="flex max-w-md flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="employeeCode">Employee code</Label>
        <Input
          id="employeeCode"
          name="employeeCode"
          defaultValue={employee.employeeCode}
          required
          autoFocus
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="fullName">Full name</Label>
        <Input id="fullName" name="fullName" defaultValue={employee.fullName} required />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="status">Status</Label>
        <Select name="status" defaultValue={employee.status}>
          <SelectTrigger id="status" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ACTIVE">Active</SelectItem>
            <SelectItem value="ON_LEAVE">On leave</SelectItem>
            <SelectItem value="TERMINATED">Terminated</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" defaultValue={employee.email ?? ""} />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="phone">Phone</Label>
        <Input id="phone" name="phone" defaultValue={employee.phone ?? ""} />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="position">Position</Label>
        <Input id="position" name="position" defaultValue={employee.position ?? ""} />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="department">Department</Label>
        <Input id="department" name="department" defaultValue={employee.department ?? ""} />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="baseSalary">Base salary</Label>
        <Input
          id="baseSalary"
          name="baseSalary"
          type="number"
          step="0.01"
          min="0"
          defaultValue={employee.baseSalary}
          required
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="hireDate">Hire date</Label>
        <Input id="hireDate" name="hireDate" type="date" defaultValue={employee.hireDate} required />
      </div>
      {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
      <Button type="submit" disabled={pending} className="w-fit">
        {pending ? "Saving..." : "Save changes"}
      </Button>
    </form>
  );
}
