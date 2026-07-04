import { listCustomers } from "@/modules/crm/service";
import { listProducts } from "@/modules/inventory/service";
import { CreateSalesOrderForm } from "@/modules/crm/components/create-sales-order-form";

export default async function NewSalesOrderPage() {
  const [customers, products] = await Promise.all([
    listCustomers(),
    listProducts(),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">New sales order</h1>
      <CreateSalesOrderForm
        customers={customers.map((c) => ({ id: c.id, name: c.name }))}
        products={products.map((p) => ({
          id: p.id,
          name: p.name,
          sku: p.sku,
          unitPrice: p.unitPrice.toString(),
        }))}
      />
    </div>
  );
}
