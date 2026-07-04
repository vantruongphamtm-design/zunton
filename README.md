# ERP-Lite

An open-source, multi-tenant business data platform: CRM, Inventory, HR, and
Finance in one self-hostable app.

> Status: v1 — all four modules (CRM, Inventory, Finance, HR) are functional.
> See [Roadmap](#roadmap--known-limitations) for what's deliberately out of scope.

## Features

- **CRM** — customers, sales orders, contracts
- **Inventory** — products, stock movements, suppliers
- **HR** — employees, attendance, payroll
- **Finance** — invoices, income/expense transactions, basic P&L report
- **Multi-tenant** — one deployment can serve many companies, with strict
  per-company data isolation (see [Multi-tenancy Model](#multi-tenancy-model))

## Tech Stack

- [Next.js](https://nextjs.org) (App Router) + TypeScript
- [PostgreSQL](https://www.postgresql.org) + [Prisma ORM](https://www.prisma.io)
- [Auth.js (NextAuth v5)](https://authjs.dev) for authentication
- Tailwind CSS + [shadcn/ui](https://ui.shadcn.com)

## Quick Start

1. Clone the repo and install dependencies:

   ```bash
   git clone <repo-url>
   cd erp-lite
   npm install
   ```

2. Copy the env file and fill in secrets:

   ```bash
   cp .env.example .env
   # generate AUTH_SECRET with: openssl rand -base64 32
   ```

3. Start a local Postgres. Two options:

   - **Docker** (recommended if you have it): `docker compose up -d`
   - **No Docker**: `npx prisma dev` — starts a local Postgres in your
     terminal and prints a `DATABASE_URL`/`SHADOW_DATABASE_URL` pair to paste
     into `.env` (note: this database is ephemeral per session). In practice
     this local server occasionally drops connections mid-session
     ("Connection terminated unexpectedly" / P1017) during longer dev
     sessions — if that happens, stop it (Ctrl+C or kill the process) and
     run `npx prisma dev` again; the underlying data persists across
     restarts. Docker is more stable for extended use.

4. Apply migrations and seed demo data:

   ```bash
   npx prisma migrate dev
   npm run db:seed
   ```

5. Run the app:

   ```bash
   npm run dev
   ```

   Demo login (created by the seed script, company "Acme Demo Co"):
   - Owner: `demo@example.com` / `demo1234`
   - Staff: `staff@example.com` / `demo1234`

## Project Structure

```
erp-lite/
├── prisma/{schema.prisma, seed.ts, migrations/}
├── src/
│   ├── app/            # routes only — thin, composition + layout
│   ├── modules/        # feature logic: actions, services, repositories
│   │   └── crm/ inventory/ finance/ hr/ company/
│   ├── server/         # db client, auth config, tenant context, rbac
│   ├── components/     # generic shared UI (shadcn primitives, layout)
│   └── lib/            # utils, env validation, error types
```

## Multi-tenancy Model

Every business table carries a `companyId` column scoping it to one company
(tenant). All data access goes through a repository layer that requires
`companyId` as an explicit argument — there is no code path that queries a
tenant-scoped table without it. See
[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the full pattern; this is the
most safety-critical part of the codebase and the first thing to understand
before contributing a new module.

## Roadmap / Known Limitations

- No double-entry general ledger — Finance is a simple income/expense ledger
  plus invoices, not full accounting.
- No multi-currency support.
- No statutory payroll tax computation (jurisdiction-specific).
- No purchase orders / multi-warehouse inventory yet.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE)
