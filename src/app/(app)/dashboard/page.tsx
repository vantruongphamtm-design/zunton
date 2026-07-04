import { getTenantContext } from "@/server/tenant-context";
import { companyRepository } from "@/modules/company/repository";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function DashboardPage() {
  const ctx = await getTenantContext();
  const company = await companyRepository.getById(ctx.companyId);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">{company?.name}</h1>
        <p className="text-sm text-muted-foreground">
          Signed in as {ctx.role.toLowerCase()}
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Welcome to ERP-Lite</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          CRM, Inventory, HR, and Finance modules will show their summaries
          here as they land.
        </CardContent>
      </Card>
    </div>
  );
}
