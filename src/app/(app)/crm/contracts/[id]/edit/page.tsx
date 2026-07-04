import { notFound } from "next/navigation";
import { getContract, listCustomers } from "@/modules/crm/service";
import { EditContractForm } from "@/modules/crm/components/edit-contract-form";

export default async function EditContractPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [contract, customers] = await Promise.all([getContract(id), listCustomers()]);
  if (!contract) notFound();

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">Edit contract</h1>
      <EditContractForm
        contract={{
          id: contract.id,
          title: contract.title,
          customerId: contract.customerId,
          status: contract.status,
          value: contract.value.toString(),
          startDate: contract.startDate.toISOString().slice(0, 10),
          endDate: contract.endDate ? contract.endDate.toISOString().slice(0, 10) : null,
        }}
        customers={customers.map((c) => ({ id: c.id, name: c.name }))}
      />
    </div>
  );
}
