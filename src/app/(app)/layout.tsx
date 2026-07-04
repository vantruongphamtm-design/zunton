import Link from "next/link";
import { getTenantContext } from "@/server/tenant-context";
import { companyRepository } from "@/modules/company/repository";
import { listMyMemberships } from "@/modules/company/service";
import { switchCompanyAction, logoutAction } from "@/modules/company/actions";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/crm/customers", label: "Customers" },
  { href: "/crm/orders", label: "Sales orders" },
  { href: "/crm/contracts", label: "Contracts" },
  { href: "/inventory/products", label: "Products" },
  { href: "/inventory/stock", label: "Stock" },
  { href: "/inventory/suppliers", label: "Suppliers" },
  { href: "/finance/invoices", label: "Invoices" },
  { href: "/finance/transactions", label: "Transactions" },
  { href: "/finance/reports", label: "Reports" },
  { href: "/hr/employees", label: "Employees" },
  { href: "/hr/attendance", label: "Attendance" },
  { href: "/hr/payroll", label: "Payroll" },
  { href: "/settings/members", label: "Members" },
  { href: "/settings/company", label: "Company" },
];

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const ctx = await getTenantContext();
  const [company, memberships] = await Promise.all([
    companyRepository.getById(ctx.companyId),
    listMyMemberships(),
  ]);

  return (
    <div className="flex min-h-svh">
      <aside className="flex w-56 flex-col justify-between border-r bg-muted/20 p-4">
        <div className="flex flex-col gap-6">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={<Button variant="outline" className="w-full justify-between" />}
            >
              {company?.name ?? "Select company"}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              {memberships.map((m) => (
                <DropdownMenuItem
                  key={m.id}
                  render={<form action={switchCompanyAction} className="w-full" />}
                >
                  <input type="hidden" name="companyId" value={m.companyId} />
                  <button type="submit" className="w-full text-left">
                    {m.company.name}
                  </button>
                </DropdownMenuItem>
              ))}
              <DropdownMenuItem render={<Link href="/select-company" />}>
                Manage companies
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <nav className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-md px-3 py-2 text-sm hover:bg-muted"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <form action={logoutAction}>
          <Button type="submit" variant="ghost" className="w-full justify-start">
            Log out
          </Button>
        </form>
      </aside>

      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}
