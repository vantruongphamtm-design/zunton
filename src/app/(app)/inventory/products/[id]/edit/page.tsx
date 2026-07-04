import { notFound } from "next/navigation";
import { getProduct, listSuppliers } from "@/modules/inventory/service";
import { EditProductForm } from "@/modules/inventory/components/edit-product-form";
import { ToggleProductActiveButton } from "@/modules/inventory/components/toggle-product-active-button";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [product, suppliers] = await Promise.all([getProduct(id), listSuppliers()]);
  if (!product) notFound();

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">Edit product</h1>
      <EditProductForm
        product={{
          id: product.id,
          sku: product.sku,
          name: product.name,
          supplierId: product.supplierId,
          unitPrice: product.unitPrice.toString(),
          unitCost: product.unitCost.toString(),
          reorderLevel: product.reorderLevel.toString(),
        }}
        suppliers={suppliers.map((s) => ({ id: s.id, name: s.name }))}
      />
      <ToggleProductActiveButton productId={product.id} isActive={product.isActive} />
    </div>
  );
}
