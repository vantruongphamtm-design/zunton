"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  ShoppingCart,
  FileText,
  Package,
  Boxes,
  Truck,
  Receipt,
  ArrowLeftRight,
  BarChart3,
  UserSquare2,
  CalendarCheck,
  Wallet,
  UserCog,
  Building2,
  ChevronsUpDown,
  Menu,
  X,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { switchCompanyAction, logoutAction } from "@/modules/company/actions";

type NavItem = { href: string; label: string; icon: LucideIcon };
type NavSection = { title: string; items: NavItem[] };

const NAV_SECTIONS: NavSection[] = [
  {
    title: "Overview",
    items: [{ href: "/dashboard", label: "Dashboard", icon: LayoutDashboard }],
  },
  {
    title: "CRM",
    items: [
      { href: "/crm/customers", label: "Customers", icon: Users },
      { href: "/crm/orders", label: "Sales orders", icon: ShoppingCart },
      { href: "/crm/contracts", label: "Contracts", icon: FileText },
    ],
  },
  {
    title: "Inventory",
    items: [
      { href: "/inventory/products", label: "Products", icon: Package },
      { href: "/inventory/stock", label: "Stock", icon: Boxes },
      { href: "/inventory/suppliers", label: "Suppliers", icon: Truck },
    ],
  },
  {
    title: "Finance",
    items: [
      { href: "/finance/invoices", label: "Invoices", icon: Receipt },
      { href: "/finance/transactions", label: "Transactions", icon: ArrowLeftRight },
      { href: "/finance/reports", label: "Reports", icon: BarChart3 },
    ],
  },
  {
    title: "HR",
    items: [
      { href: "/hr/employees", label: "Employees", icon: UserSquare2 },
      { href: "/hr/attendance", label: "Attendance", icon: CalendarCheck },
      { href: "/hr/payroll", label: "Payroll", icon: Wallet },
    ],
  },
  {
    title: "Settings",
    items: [
      { href: "/settings/members", label: "Members", icon: UserCog },
      { href: "/settings/company", label: "Company", icon: Building2 },
    ],
  },
];

type Membership = {
  id: string;
  companyId: string;
  company: { name: string };
};

function NavLink({ item, onNavigate }: { item: NavItem; onNavigate?: () => void }) {
  const pathname = usePathname();
  const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      className={
        "flex items-center gap-2.5 rounded-md border-2 px-3 py-2 text-sm font-medium transition-colors " +
        (isActive
          ? "border-foreground bg-primary text-primary-foreground shadow-brutal-sm"
          : "border-transparent hover:border-foreground hover:bg-accent")
      }
    >
      <Icon className="size-4 shrink-0" />
      {item.label}
    </Link>
  );
}

export function SidebarContent({
  companyName,
  memberships,
  onNavigate,
}: {
  companyName: string;
  memberships: Membership[];
  onNavigate?: () => void;
}) {
  return (
    <div className="flex h-full flex-col justify-between gap-6 p-4">
      <div className="flex flex-col gap-6">
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="outline"
                className="w-full justify-between font-bold"
              />
            }
          >
            <span className="truncate">{companyName}</span>
            <ChevronsUpDown className="size-4 shrink-0 opacity-60" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-(--anchor-width)">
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
            <DropdownMenuItem render={<Link href="/select-company" onClick={onNavigate} />}>
              Manage companies
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <nav className="flex flex-col gap-4">
          {NAV_SECTIONS.map((section) => (
            <div key={section.title} className="flex flex-col gap-1">
              <span className="px-3 text-xs font-bold tracking-wide text-muted-foreground uppercase">
                {section.title}
              </span>
              {section.items.map((item) => (
                <NavLink key={item.href} item={item} onNavigate={onNavigate} />
              ))}
            </div>
          ))}
        </nav>
      </div>

      <form action={logoutAction}>
        <Button type="submit" variant="secondary" className="w-full justify-start">
          Log out
        </Button>
      </form>
    </div>
  );
}

export function MobileNav({
  companyName,
  memberships,
}: {
  companyName: string;
  memberships: Membership[];
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex items-center justify-between border-b-2 border-foreground bg-background p-3 md:hidden">
      <span className="font-bold">{companyName}</span>
      <Button
        variant="outline"
        size="icon"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((v) => !v)}
      >
        {open ? <X className="size-5" /> : <Menu className="size-5" />}
      </Button>

      {open && (
        <div className="fixed inset-0 top-[57px] z-40 bg-background">
          <SidebarContent
            companyName={companyName}
            memberships={memberships}
            onNavigate={() => setOpen(false)}
          />
        </div>
      )}
    </div>
  );
}
