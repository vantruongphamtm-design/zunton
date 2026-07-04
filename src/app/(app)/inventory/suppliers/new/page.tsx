import { CreateSupplierForm } from "@/modules/inventory/components/create-supplier-form";

export default function NewSupplierPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">New supplier</h1>
      <CreateSupplierForm />
    </div>
  );
}
