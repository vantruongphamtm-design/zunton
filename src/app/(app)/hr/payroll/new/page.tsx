import { listEmployees } from "@/modules/hr/service";
import { CreatePayrollForm } from "@/modules/hr/components/create-payroll-form";

export default async function NewPayrollPage() {
  const employees = await listEmployees();

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">New payroll</h1>
      <CreatePayrollForm
        employees={employees.map((e) => ({
          id: e.id,
          fullName: e.fullName,
          employeeCode: e.employeeCode,
        }))}
      />
    </div>
  );
}
