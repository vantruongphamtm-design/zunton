import Link from "next/link";
import { getTenantContext } from "@/server/tenant-context";
import { companyRepository } from "@/modules/company/repository";
import { listCustomers, listSalesOrders } from "@/modules/crm/service";
import { listProducts } from "@/modules/inventory/service";
import { listInvoices, getProfitAndLossReport } from "@/modules/finance/service";
import { listEmployees } from "@/modules/hr/service";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function DashboardPage() {
  const ctx = await getTenantContext();
  const [company, customers, orders, products, invoices, employees, pnl] =
    await Promise.all([
      companyRepository.getById(ctx.companyId),
      listCustomers(),
      listSalesOrders(),
      listProducts(),
      listInvoices(),
      listEmployees(),
      getProfitAndLossReport(),
    ]);

  const lowStockCount = products.filter(
    (p) => Number(p.quantityOnHand) <= Number(p.reorderLevel),
  ).length;
  const openInvoicesTotal = invoices
    .filter((inv) => inv.status !== "PAID" && inv.status !== "CANCELLED")
    .reduce((sum, inv) => sum + Number(inv.totalAmount), 0);
  const netThisMonth = pnl[0]?.net ?? 0;

  const stats = [
    { label: "Customers", value: customers.length, href: "/crm/customers" },
    { label: "Sales orders", value: orders.length, href: "/crm/orders" },
    { label: "Products", value: products.length, href: "/inventory/products" },
    {
      label: "Low stock",
      value: lowStockCount,
      href: "/inventory/products",
      warn: lowStockCount > 0,
    },
    {
      label: "Open invoices total",
      value: openInvoicesTotal.toFixed(2),
      href: "/finance/invoices",
    },
    {
      label: "Net this month",
      value: netThisMonth.toFixed(2),
      href: "/finance/reports",
    },
    { label: "Employees", value: employees.length, href: "/hr/employees" },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">{company?.name}</h1>
        <p className="text-sm text-muted-foreground">
          Signed in as {ctx.role.toLowerCase()}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {stats.map((stat) => (
          <Link key={stat.label} href={stat.href}>
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-normal text-muted-foreground">
                  {stat.label}
                </CardTitle>
              </CardHeader>
              <CardContent
                className={
                  "text-2xl font-semibold" +
                  ("warn" in stat && stat.warn ? " text-destructive" : "")
                }
              >
                {stat.value}
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
