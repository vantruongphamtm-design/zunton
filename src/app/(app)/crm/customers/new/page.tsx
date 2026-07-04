import { CreateCustomerForm } from "@/modules/crm/components/create-customer-form";

export default function NewCustomerPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">New customer</h1>
      <CreateCustomerForm />
    </div>
  );
}
