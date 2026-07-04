import { getTenantContext } from "@/server/tenant-context";
import { companyRepository } from "@/modules/company/repository";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function CompanySettingsPage() {
  const ctx = await getTenantContext();
  const company = await companyRepository.getById(ctx.companyId);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">Company</h1>
      <Card className="max-w-md">
        <CardHeader>
          <CardTitle>{company?.name}</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          <p>Slug: {company?.slug}</p>
          <p>Your role: {ctx.role}</p>
        </CardContent>
      </Card>
    </div>
  );
}
