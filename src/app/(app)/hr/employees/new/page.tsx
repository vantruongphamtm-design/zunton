import { CreateEmployeeForm } from "@/modules/hr/components/create-employee-form";

export default function NewEmployeePage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">New employee</h1>
      <CreateEmployeeForm />
    </div>
  );
}
