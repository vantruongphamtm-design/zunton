import { listCustomers } from "@/modules/crm/service";
import { CreateInvoiceForm } from "@/modules/finance/components/create-invoice-form";

export default async function NewInvoicePage() {
  const customers = await listCustomers();

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">New invoice</h1>
      <CreateInvoiceForm
        customers={customers.map((c) => ({ id: c.id, name: c.name }))}
      />
    </div>
  );
}
