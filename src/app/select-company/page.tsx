import { switchCompanyAction } from "@/modules/company/actions";
import { listMyMemberships } from "@/modules/company/service";
import { CreateCompanyForm } from "@/modules/company/components/create-company-form";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default async function SelectCompanyPage() {
  const memberships = await listMyMemberships();

  return (
    <div className="mx-auto flex min-h-svh max-w-md flex-col justify-center gap-6 p-4">
      {memberships.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Choose a company</CardTitle>
            <CardDescription>Pick which company to work in.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            {memberships.map((m) => (
              <form key={m.id} action={switchCompanyAction}>
                <input type="hidden" name="companyId" value={m.companyId} />
                <Button
                  type="submit"
                  variant="outline"
                  className="w-full justify-between"
                >
                  <span>{m.company.name}</span>
                  <span className="text-xs text-muted-foreground">{m.role}</span>
                </Button>
              </form>
            ))}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Create a new company</CardTitle>
          <CardDescription>
            Start a fresh workspace — you&apos;ll be its owner.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <CreateCompanyForm />
        </CardContent>
      </Card>
    </div>
  );
}
