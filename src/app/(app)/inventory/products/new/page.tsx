import { listSuppliers } from "@/modules/inventory/service";
import { CreateProductForm } from "@/modules/inventory/components/create-product-form";

export default async function NewProductPage() {
  const suppliers = await listSuppliers();

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">New product</h1>
      <CreateProductForm suppliers={suppliers} />
    </div>
  );
}
