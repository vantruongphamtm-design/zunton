import { notFound } from "next/navigation";
import { getEmployee } from "@/modules/hr/service";
import { EditEmployeeForm } from "@/modules/hr/components/edit-employee-form";

export default async function EditEmployeePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const employee = await getEmployee(id);
  if (!employee) notFound();

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">Edit employee</h1>
      <EditEmployeeForm
        employee={{
          id: employee.id,
          employeeCode: employee.employeeCode,
          fullName: employee.fullName,
          email: employee.email,
          phone: employee.phone,
          position: employee.position,
          department: employee.department,
          baseSalary: employee.baseSalary.toString(),
          hireDate: employee.hireDate.toISOString().slice(0, 10),
          status: employee.status,
        }}
      />
    </div>
  );
}
