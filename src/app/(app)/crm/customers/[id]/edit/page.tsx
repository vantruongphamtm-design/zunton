import { notFound } from "next/navigation";
import { getCustomer } from "@/modules/crm/service";
import { EditCustomerForm } from "@/modules/crm/components/edit-customer-form";

export default async function EditCustomerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const customer = await getCustomer(id);
  if (!customer) notFound();

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">Edit customer</h1>
      <EditCustomerForm customer={customer} />
    </div>
  );
}
