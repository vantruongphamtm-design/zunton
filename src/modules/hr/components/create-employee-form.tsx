"use client";

import { useActionState } from "react";
import { createEmployeeAction } from "@/modules/hr/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function CreateEmployeeForm() {
  const [state, formAction, pending] = useActionState(createEmployeeAction, undefined);

  return (
    <form action={formAction} className="flex max-w-md flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="employeeCode">Employee code</Label>
        <Input id="employeeCode" name="employeeCode" required autoFocus />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="fullName">Full name</Label>
        <Input id="fullName" name="fullName" required />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="phone">Phone</Label>
        <Input id="phone" name="phone" />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="position">Position</Label>
        <Input id="position" name="position" />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="department">Department</Label>
        <Input id="department" name="department" />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="baseSalary">Base salary</Label>
        <Input id="baseSalary" name="baseSalary" type="number" step="0.01" min="0" required />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="hireDate">Hire date</Label>
        <Input id="hireDate" name="hireDate" type="date" required />
      </div>
      {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
      <Button type="submit" disabled={pending} className="w-fit">
        {pending ? "Saving..." : "Save employee"}
      </Button>
    </form>
  );
}
