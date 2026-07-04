import { listCustomers } from "@/modules/crm/service";
import { CreateContractForm } from "@/modules/crm/components/create-contract-form";

export default async function NewContractPage() {
  const customers = await listCustomers();

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">New contract</h1>
      <CreateContractForm
        customers={customers.map((c) => ({ id: c.id, name: c.name }))}
      />
    </div>
  );
}
