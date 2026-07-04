import { getTenantContext } from "@/server/tenant-context";
import { can } from "@/server/rbac";
import { listMembers, listPendingInvites } from "@/modules/company/service";
import { InviteMemberForm } from "@/modules/company/components/invite-member-form";
import { RemoveMemberButton } from "@/modules/company/components/remove-member-button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default async function MembersPage() {
  const ctx = await getTenantContext();
  const canManage = can(ctx.role, "settings:members");

  const [members, invites] = await Promise.all([
    listMembers(),
    canManage ? listPendingInvites() : Promise.resolve([]),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">Members</h1>

      <Card>
        <CardHeader>
          <CardTitle>Team</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                {canManage && <TableHead></TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {members.map((m) => (
                <TableRow key={m.id}>
                  <TableCell>{m.user.name}</TableCell>
                  <TableCell>{m.user.email}</TableCell>
                  <TableCell>{m.role}</TableCell>
                  {canManage && (
                    <TableCell>
                      <RemoveMemberButton memberId={m.id} />
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {canManage && (
        <Card>
          <CardHeader>
            <CardTitle>Invite a teammate</CardTitle>
            <CardDescription>
              Email sending isn&apos;t wired up yet — copy the invite link
              below and share it manually.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <InviteMemberForm />
            {invites.length > 0 && (
              <div className="flex flex-col gap-2 text-sm">
                {invites.map((invite) => (
                  <div
                    key={invite.id}
                    className="flex items-center justify-between rounded-md border p-2"
                  >
                    <span>
                      {invite.email} · {invite.role}
                    </span>
                    <code className="truncate text-xs text-muted-foreground">
                      /invite/{invite.token}
                    </code>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
