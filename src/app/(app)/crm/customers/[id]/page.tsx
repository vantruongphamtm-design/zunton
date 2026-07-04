import Link from "next/link";
import { notFound } from "next/navigation";
import { getCustomer, listSalesOrders, listContracts } from "@/modules/crm/service";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function CustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const customer = await getCustomer(id);
  if (!customer) notFound();

  const [orders, contracts] = await Promise.all([
    listSalesOrders(),
    listContracts(),
  ]);
  const customerOrders = orders.filter((o) => o.customerId === id);
  const customerContracts = contracts.filter((c) => c.customerId === id);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{customer.name}</h1>
          <p className="text-sm text-muted-foreground">{customer.type}</p>
        </div>
        <Button render={<Link href={`/crm/customers/${customer.id}/edit`} />} nativeButton={false}>
          Edit
        </Button>
      </div>

      <Card className="max-w-md">
        <CardHeader>
          <CardTitle>Details</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-1 text-sm">
          <p>Email: {customer.email ?? "—"}</p>
          <p>Phone: {customer.phone ?? "—"}</p>
          <p>Tax code: {customer.taxCode ?? "—"}</p>
          <p>Address: {customer.address ?? "—"}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Sales orders</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-1 text-sm">
          {customerOrders.length === 0 && <p className="text-muted-foreground">None yet.</p>}
          {customerOrders.map((o) => (
            <Link key={o.id} href={`/crm/orders/${o.id}`} className="underline">
              {o.code} — {o.totalAmount.toString()}
            </Link>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Contracts</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-1 text-sm">
          {customerContracts.length === 0 && <p className="text-muted-foreground">None yet.</p>}
          {customerContracts.map((c) => (
            <p key={c.id}>
              {c.title} — {c.status}
            </p>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
