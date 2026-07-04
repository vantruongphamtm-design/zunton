import { notFound } from "next/navigation";
import { getSupplier } from "@/modules/inventory/service";
import { EditSupplierForm } from "@/modules/inventory/components/edit-supplier-form";

export default async function EditSupplierPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supplier = await getSupplier(id);
  if (!supplier) notFound();

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">Edit supplier</h1>
      <EditSupplierForm supplier={supplier} />
    </div>
  );
}
