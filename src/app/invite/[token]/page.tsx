import Link from "next/link";
import { auth } from "@/server/auth";
import { acceptInviteAction } from "@/modules/company/actions";
import { getInviteByToken } from "@/modules/company/service";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default async function InvitePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const invite = await getInviteByToken(token);
  const session = await auth();

  const isValid =
    invite && invite.status === "PENDING" && invite.expiresAt > new Date();

  async function accept() {
    "use server";
    await acceptInviteAction(token);
  }

  return (
    <div className="mx-auto flex min-h-svh max-w-sm items-center justify-center p-4">
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Team invite</CardTitle>
          {isValid ? (
            <CardDescription>
              You&apos;ve been invited to join <b>{invite.company.name}</b> as{" "}
              {invite.role}.
            </CardDescription>
          ) : (
            <CardDescription>
              This invite link is invalid or has expired.
            </CardDescription>
          )}
        </CardHeader>
        {isValid && (
          <CardContent>
            {session?.user ? (
              <form action={accept}>
                <Button type="submit" className="w-full">
                  Accept invite
                </Button>
              </form>
            ) : (
              <p className="text-sm text-muted-foreground">
                Please{" "}
                <Link href="/login" className="underline">
                  log in
                </Link>{" "}
                or{" "}
                <Link href="/register" className="underline">
                  sign up
                </Link>{" "}
                with <b>{invite.email}</b>, then come back to this link to
                accept.
              </p>
            )}
          </CardContent>
        )}
      </Card>
    </div>
  );
}
