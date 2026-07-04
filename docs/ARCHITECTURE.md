# Architecture

## Tenant isolation (read this first)

ERP-Lite is multi-tenant: one deployment, many companies, one shared database
and schema. Every business table has a `companyId` column. The risk this
creates — company A seeing company B's data — is treated as the single
highest-severity class of bug in this codebase, and the design makes it
structural to avoid rather than a matter of remembering to add a `WHERE`
clause.

### The chokepoint: `getTenantContext()`

`src/server/tenant-context.ts` exports `getTenantContext()`, which:

1. Reads the authenticated session (`Auth.js`) and its `activeCompanyId` claim.
2. Re-verifies a matching `CompanyMember` row still exists in the database —
   never trusts the JWT claim alone, since a user removed from a company
   mid-session could otherwise retain a stale claim until token expiry.
3. Returns `{ userId, companyId, role }`.

This is called exactly once per request, at the top of a `service.ts`
function — never in `app/` routes or components directly.

### The layers

```
UI (Server/Client Component)
   │
   ▼
Server Action (modules/*/actions.ts)      "use server", calls service only
   │
   ▼
Service (modules/*/service.ts)            getTenantContext() + can() check + Zod validation
   │
   ▼
Repository (modules/*/repository.ts)      companyId required as explicit param
   │
   ▼
Prisma Client (server/db.ts) → PostgreSQL
```

Route Handlers (`app/api/**/route.ts`) follow the same rule when they exist —
they call the same service layer, never `db` directly.

### The repository convention

Every repository function takes `companyId` as an explicit, required
argument — not optional, not inferred. This makes the scoping visible at
every call site and in every code review diff.

```typescript
export const customerRepository = {
  list(companyId: string) {
    return db.customer.findMany({ where: { companyId } });
  },
  getById(companyId: string, id: string) {
    // companyId in the WHERE, not checked after the fact — a cross-tenant
    // id guess returns null, never another tenant's row.
    return db.customer.findFirst({ where: { id, companyId } });
  },
  update(companyId: string, id: string, data: UpdateInput) {
    // updateMany, not update() by bare id — a cross-tenant id affects 0 rows.
    return db.customer.updateMany({ where: { id, companyId }, data });
  },
};
```

Rule: **never** use `findUnique`/`update`/`delete` by a bare `id` on a
tenant-scoped model. Always `findFirst`/`updateMany`/`deleteMany` scoped by
`companyId`.

### Guardrails

- Only `modules/*/repository.ts` files may import `@/server/db`.
- Every module should have a cross-tenant isolation test: seed two companies,
  assert `repository.getById(companyA, recordFromCompanyB.id)` returns `null`.
- Invite tokens (`CompanyInvite.token`) are cryptographically random, expire,
  and are single-use.
- Authorization (`can(role, permission)` in `src/server/rbac.ts`) is enforced
  in the service layer, never only hidden in the UI.

## Auth

Auth.js (NextAuth v5), Credentials provider + `@auth/prisma-adapter`, JWT
session strategy. `activeCompanyId` and `role` are carried as custom JWT
claims, refreshed when the user switches company — but always re-verified
against the database in `getTenantContext()` rather than trusted blindly.

Roles per company: `OWNER > ADMIN > STAFF`, checked via a simple capability
matrix in `src/server/rbac.ts`. No per-module fine-grained permissions in v1.
