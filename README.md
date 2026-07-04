# ERP-Lite — Open Source ERP & Business Management Software (CRM, Inventory, Finance, HR)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-16-black)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-blue)](https://www.typescriptlang.org)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1)](https://www.postgresql.org)
[![Prisma](https://img.shields.io/badge/Prisma-7-2D3748)](https://www.prisma.io)

**ERP-Lite** is a free, open-source, self-hostable **ERP (Enterprise Resource
Planning) software** for small and medium businesses. It combines the four
systems most companies need in one place — **CRM** (customer relationship
management), **Inventory management**, **Finance/Accounting**, and **HR &
payroll management** — as a single **multi-tenant SaaS-ready web
application**. Deploy it once and run multiple companies/organizations from
the same install, each with fully isolated data.

Built with **Next.js**, **TypeScript**, **PostgreSQL**, and **Prisma ORM** —
a modern, production-grade stack that's easy for developers to read, extend,
and self-host as a business management system alternative to closed-source
ERP/CRM SaaS products.

---

## Table of Contents

- [Why ERP-Lite?](#why-erp-lite)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Installation & Setup Guide (Step by Step)](#installation--setup-guide-step-by-step)
- [Demo Login Credentials](#demo-login-credentials)
- [Project Structure](#project-structure)
- [Multi-Tenancy & Security Model](#multi-tenancy--security-model)
- [Troubleshooting](#troubleshooting)
- [Roadmap / Known Limitations](#roadmap--known-limitations)
- [Contributing](#contributing)
- [FAQ](#faq)
- [License](#license)

---

## Why ERP-Lite?

Most small businesses end up stitching together a spreadsheet for
inventory, a separate CRM tool for sales, a third app for invoicing, and a
fourth for payroll. ERP-Lite gives you all four in **one open-source
codebase** you fully own and control:

- **No vendor lock-in** — your data lives in your own PostgreSQL database.
- **No per-seat SaaS fees** — self-host it once, add unlimited companies and
  users (subject only to your own server capacity).
- **Multi-tenant by design** — one deployment can serve many separate
  businesses/organizations, each with strictly isolated data, making it
  suitable both for a single company's internal use and for anyone wanting
  to offer it as a hosted service to multiple customers.
- **Readable, modern codebase** — a clean reference architecture (Server
  Actions → services → repositories) that's straightforward for developers
  to audit, learn from, and extend with new modules.

## Features

### CRM (Customer Relationship Management)
- Customer database (organizations and individuals)
- Sales orders with line items and automatic total calculation
- Contract tracking with status and value

### Inventory Management
- Product catalog with SKU, cost, and price
- Supplier management
- Stock movement tracking (stock-in, stock-out, adjustments) with automatic
  quantity-on-hand updates

### Finance & Accounting
- Sales and purchase invoices with line items
- Income/expense transaction ledger with custom categories
- Profit & Loss (P&L) report grouped by month

### HR & Payroll
- Employee records (position, department, salary, hire date)
- Daily attendance tracking (present/absent/leave/half-day)
- Payroll runs with automatic net-pay calculation (base salary + bonus − deductions)

### Platform / Multi-Tenant SaaS Foundation
- Email/password authentication (Auth.js / NextAuth v5)
- Multi-company support — one user can belong to and switch between several
  companies, each with fully isolated data
- Role-based access control (Owner / Admin / Staff)
- Team invites via shareable link
- Dashboard aggregating live KPIs across all four modules

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | [Next.js](https://nextjs.org) 16 (App Router), TypeScript |
| Database | [PostgreSQL](https://www.postgresql.org) |
| ORM | [Prisma](https://www.prisma.io) 7 |
| Auth | [Auth.js (NextAuth v5)](https://authjs.dev) |
| UI | Tailwind CSS + [shadcn/ui](https://ui.shadcn.com) (base-ui primitives) |
| Validation | [Zod](https://zod.dev) |
| Testing | [Vitest](https://vitest.dev) |

## Prerequisites

Before you start, make sure you have the following installed:

1. **Node.js 20 or later** — check with `node -v`. Download from
   [nodejs.org](https://nodejs.org) if you don't have it.
2. **npm** (comes bundled with Node.js) — check with `npm -v`.
3. **Git** — check with `git -v`.
4. **A way to run PostgreSQL locally** — pick one:
   - **Docker Desktop** (recommended, most reliable) — [docker.com](https://www.docker.com/products/docker-desktop/)
   - *or* no Docker at all — the project can spin up a temporary local
     Postgres for you via `npx prisma dev` (see step 3 below).

You do **not** need to install PostgreSQL, Next.js, or any other dependency
globally — everything else is installed automatically by `npm install`.

## Installation & Setup Guide (Step by Step)

Follow these steps in order. Each one includes exactly which commands to
run and what to expect.

### Step 1 — Clone the repository

```bash
git clone <your-repo-url>
cd erp-lite
```

### Step 2 — Install dependencies

```bash
npm install
```

This installs Next.js, Prisma, Auth.js, and every other package listed in
`package.json`, and automatically generates the Prisma client
(`postinstall` runs `prisma generate` for you — you don't need to run it
manually).

### Step 3 — Configure environment variables

Copy the example env file:

```bash
cp .env.example .env
```

Open the new `.env` file and fill in two things:

1. **`AUTH_SECRET`** — a random secret used to sign login sessions. Generate
   one with:

   ```bash
   openssl rand -base64 32
   ```

   (No OpenSSL on Windows? Any random 32+ character string works for local
   development — just don't reuse it in production.)

2. **`DATABASE_URL`** — the PostgreSQL connection string. This depends on
   which database option you choose next.

### Step 4 — Start PostgreSQL

Choose **one** of the two options below.

**Option A — Docker (recommended):**

```bash
docker compose up -d
```

This starts a PostgreSQL 16 container matching the `DATABASE_URL` already
filled in `.env.example`/`.env` by default — no further edits needed.

**Option B — No Docker (quick local testing):**

```bash
npx prisma dev
```

This starts a temporary local Postgres server directly in your terminal and
prints a `DATABASE_URL` (and `SHADOW_DATABASE_URL`) to the console. Copy
both values into your `.env` file. Leave this terminal window running —
it's your database server for as long as you're developing.

> ⚠️ **Known quirk:** this lightweight local server can occasionally drop
> its connection mid-session (you'll see an error like `Connection
> terminated unexpectedly` or Prisma error code `P1017`). If that happens,
> stop it (`Ctrl+C`) and run `npx prisma dev` again — your data is preserved
> across restarts. If you hit this often, switch to Docker (Option A), which
> doesn't have this issue.

### Step 5 — Run database migrations

```bash
npx prisma migrate dev
```

This creates all the tables (companies, users, customers, products,
invoices, employees, etc.) in your database.

### Step 6 — Seed demo data (optional but recommended)

```bash
npm run db:seed
```

This creates a demo company ("Acme Demo Co") with a ready-to-use login and
sample customers, products, invoices, and employees — the fastest way to
see the app working with real-looking data. Safe to run more than once
(it detects existing data and skips re-seeding).

### Step 7 — Start the development server

```bash
npm run dev
```

Open **http://localhost:3000** in your browser. You should see the
ERP-Lite landing page.

### Step 8 — Log in

Use the [demo credentials](#demo-login-credentials) below, or click
**Get started** to register your own account and create a new company from
scratch.

## Demo Login Credentials

If you ran the seed script in Step 6, use these to log in immediately:

| Role | Email | Password |
|---|---|---|
| Owner | `demo@example.com` | `demo1234` |
| Staff | `staff@example.com` | `demo1234` |

Both accounts belong to the seeded company **"Acme Demo Co"**, which already
has sample customers, products, invoices, and employees so you can explore
every module right away.

## Project Structure

```
erp-lite/
├── prisma/
│   ├── schema.prisma      # data model for every module
│   ├── seed.ts            # demo data script (npm run db:seed)
│   └── migrations/
├── src/
│   ├── app/               # Next.js routes — thin, composition + layout only
│   ├── modules/           # feature logic: actions → services → repositories
│   │   ├── crm/           # customers, sales orders, contracts
│   │   ├── inventory/     # products, suppliers, stock movements
│   │   ├── finance/       # invoices, transactions, P&L report
│   │   ├── hr/            # employees, attendance, payroll
│   │   └── company/       # tenant/auth core: register, invite, RBAC
│   ├── server/            # db client, auth config, tenant context, rbac
│   ├── components/        # shared UI (shadcn/ui primitives, layout)
│   └── lib/                # utils, env validation
├── docs/ARCHITECTURE.md   # tenant-isolation pattern explained in depth
├── docker-compose.yml     # local PostgreSQL for development
└── .github/workflows/     # CI: lint, typecheck, test, build
```

## Multi-Tenancy & Security Model

ERP-Lite is a **multi-tenant application**: one deployment, one shared
database, many companies. Every business table carries a `companyId`
column, and all data access goes through a repository layer that requires
`companyId` as an **explicit function argument** — there is no code path in
the app that can query a tenant-scoped table without it. Membership is
re-verified against the database on every request rather than trusted from
a session cookie alone.

This is the single most safety-critical part of the codebase. Full details,
including the exact patterns used to prevent cross-tenant data leaks, are
documented in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — read this
before contributing a new module.

## Troubleshooting

**"Connection terminated unexpectedly" / Prisma error P1017**
You're most likely using `npx prisma dev` (Option B in Setup). Stop it and
run `npx prisma dev` again — see the note in [Step 4](#step-4--start-postgresql).
For a permanently stable local database, switch to Docker.

**`npm run dev` starts but pages show a database error**
Check that PostgreSQL is actually running (`docker compose ps` or the
`npx prisma dev` terminal window) and that `DATABASE_URL` in `.env` matches
it exactly.

**Migrations fail with "table already exists"**
Your database already has ERP-Lite's schema from a previous run. Either
point `DATABASE_URL` at a fresh database, or run
`npx prisma migrate reset` to wipe and re-apply from scratch (⚠️ this
deletes all data in that database).

**Forgot the demo password**
It's `demo1234` for both seeded accounts — see
[Demo Login Credentials](#demo-login-credentials).

## Roadmap / Known Limitations

ERP-Lite intentionally keeps v1 scoped to core CRUD workflows per module.
Not (yet) included:

- No double-entry general ledger — Finance is a simple income/expense
  ledger plus invoices, not full accounting software.
- No multi-currency support.
- No statutory payroll tax computation (varies by country/jurisdiction).
- No purchase orders or multi-warehouse inventory.
- No automated email delivery for team invites (the invite link is shown
  in-app to copy and share manually).

Contributions adding any of the above are welcome — see below.

## Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md)
first — it explains the one rule that matters most (tenant-isolation) and
the exact pattern to follow when adding a new module or feature.

## FAQ

**Is ERP-Lite free to use?**
Yes — it's MIT-licensed, free for personal and commercial use, including
running it as a paid hosted service for your own customers.

**Can one deployment serve multiple companies (multi-tenant SaaS)?**
Yes. Users can belong to multiple companies and switch between them; each
company's data (customers, products, invoices, employees, etc.) is fully
isolated from every other company.

**Do I need Docker to run this?**
No. Docker is recommended for a stable local database, but `npx prisma dev`
lets you run everything without installing Docker — see
[Step 4](#step-4--start-postgresql).

**What's the difference between ERP-Lite and a full ERP like SAP or Odoo?**
ERP-Lite covers the four modules most small/medium businesses actually use
day to day (CRM, Inventory, Finance, HR) with a much smaller, easier-to-read
codebase — it's meant to be a lightweight, self-hostable alternative you can
fully understand and extend yourself, not a full enterprise suite.

## License

[MIT](LICENSE) — free for personal and commercial use.
