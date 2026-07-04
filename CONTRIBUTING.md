# Contributing to ERP-Lite

## The one rule that matters most

**Every query on a tenant-scoped model (anything with a `companyId` column)
MUST filter by `companyId`.**

- Use `findFirst`/`updateMany`/`deleteMany` scoped by `companyId` — never
  `findUnique`/`update`/`delete` by a bare `id` alone. A cross-tenant ID guess
  must silently affect zero rows, not another company's data.
- All Prisma queries go through `src/modules/*/repository.ts`. Do not import
  `@/server/db` from `actions.ts`, `service.ts`, components, or route
  handlers — only repository files may touch the database directly.
- `companyId` always comes from `getTenantContext()` (`src/server/tenant-context.ts`),
  which re-verifies membership server-side. Never trust a `companyId` from a
  request body, query param, or hidden form field.

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the full reasoning.

## Dev setup

See the [Quick Start](README.md#quick-start) in the README.

## Adding a new module

Copy the shape of an existing module (start with `src/modules/inventory/` —
it's the reference implementation with no cross-module dependencies):

1. Add models to `prisma/schema.prisma` — every table gets `companyId String`,
   a `Company` relation with `onDelete: Cascade`, and `@@index([companyId])`.
2. Run `npx prisma migrate dev --name <description>`.
3. `repository.ts` — functions take `companyId` as an explicit first argument.
4. `service.ts` — calls `getTenantContext()`, checks `can(role, permission)`
   from `src/server/rbac.ts`, validates input with Zod, calls the repository.
5. `actions.ts` — `"use server"` functions that call only the service layer.
6. Pages under `src/app/(app)/<module>/`.
7. Add a cross-tenant isolation test: seed two companies, assert
   `repository.getById(companyA, recordFromCompanyB.id)` returns `null`.

## Before opening a PR

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

## Commit convention

[Conventional Commits](https://www.conventionalcommits.org) (`feat:`, `fix:`,
`docs:`, `refactor:`, etc.) where practical — not strictly enforced yet, but
appreciated.
