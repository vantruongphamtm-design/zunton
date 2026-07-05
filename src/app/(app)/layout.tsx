import { getTenantContext } from "@/server/tenant-context";
import { companyRepository } from "@/modules/company/repository";
import { listMyMemberships } from "@/modules/company/service";
import { SidebarContent, MobileNav } from "@/components/app-sidebar";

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

  const companyName = company?.name ?? "Select company";

  return (
    <div className="flex min-h-svh flex-col md:flex-row">
      <MobileNav companyName={companyName} memberships={memberships} />

      <aside className="hidden w-64 shrink-0 border-r-2 border-foreground bg-muted/30 md:flex">
        <SidebarContent companyName={companyName} memberships={memberships} />
      </aside>

      <main className="min-w-0 flex-1 p-6">{children}</main>
    </div>
  );
}
