// Run with `npm run db:seed` (or `npx prisma db seed`).
// Not imported by the app — instantiates its own Prisma client so it can run
// as a plain script outside Next.js (src/server/db.ts is guarded by the
// "server-only" package, which is a no-op only inside Next's bundler).
import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const db = new PrismaClient({ adapter });

const DEMO_PASSWORD = "demo1234";

async function main() {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  const owner = await db.user.upsert({
    where: { email: "demo@example.com" },
    update: {},
    create: { email: "demo@example.com", name: "Demo Owner", passwordHash },
  });
  const staff = await db.user.upsert({
    where: { email: "staff@example.com" },
    update: {},
    create: { email: "staff@example.com", name: "Demo Staff", passwordHash },
  });

  const existingCompany = await db.company.findUnique({
    where: { slug: "acme-demo" },
  });
  const company = await db.company.upsert({
    where: { slug: "acme-demo" },
    update: {},
    create: { name: "Acme Demo Co", slug: "acme-demo" },
  });

  await db.companyMember.upsert({
    where: { companyId_userId: { companyId: company.id, userId: owner.id } },
    update: {},
    create: { companyId: company.id, userId: owner.id, role: "OWNER" },
  });
  await db.companyMember.upsert({
    where: { companyId_userId: { companyId: company.id, userId: staff.id } },
    update: {},
    create: { companyId: company.id, userId: staff.id, role: "STAFF" },
  });

  console.log(`Demo company ready: ${company.name} (${company.slug})`);
  console.log(`  Owner login: demo@example.com / ${DEMO_PASSWORD}`);
  console.log(`  Staff login: staff@example.com / ${DEMO_PASSWORD}`);

  if (existingCompany) {
    console.log("Sample business data already seeded — skipping.");
    return;
  }

  // --- Inventory ---
  const supplierA = await db.supplier.create({
    data: { companyId: company.id, name: "Northwind Supplies", email: "sales@northwind.example" },
  });
  const supplierB = await db.supplier.create({
    data: { companyId: company.id, name: "Acme Parts Co", email: "orders@acmeparts.example" },
  });

  const products = await Promise.all([
    db.product.create({
      data: {
        companyId: company.id,
        sku: "WIDGET-001",
        name: "Standard Widget",
        supplierId: supplierA.id,
        unitPrice: 19.99,
        unitCost: 8.5,
        reorderLevel: 20,
      },
    }),
    db.product.create({
      data: {
        companyId: company.id,
        sku: "GADGET-002",
        name: "Deluxe Gadget",
        supplierId: supplierA.id,
        unitPrice: 49.99,
        unitCost: 22,
        reorderLevel: 10,
      },
    }),
    db.product.create({
      data: {
        companyId: company.id,
        sku: "PART-003",
        name: "Replacement Part",
        supplierId: supplierB.id,
        unitPrice: 5.5,
        unitCost: 2,
        reorderLevel: 50,
      },
    }),
  ]);

  for (const product of products) {
    await db.$transaction(async (tx) => {
      await tx.stockMovement.create({
        data: {
          companyId: company.id,
          productId: product.id,
          type: "IN",
          quantity: 100,
          reason: "Initial stock",
          createdById: owner.id,
        },
      });
      await tx.product.update({
        where: { id: product.id },
        data: { quantityOnHand: { increment: 100 } },
      });
    });
  }

  // --- CRM ---
  const customers = await Promise.all([
    db.customer.create({
      data: {
        companyId: company.id,
        name: "Globex Corporation",
        type: "ORGANIZATION",
        email: "buyer@globex.example",
      },
    }),
    db.customer.create({
      data: {
        companyId: company.id,
        name: "Initech LLC",
        type: "ORGANIZATION",
        email: "procurement@initech.example",
      },
    }),
    db.customer.create({
      data: { companyId: company.id, name: "Jane Doe", type: "INDIVIDUAL" },
    }),
  ]);

  const order = await db.$transaction((tx) =>
    tx.salesOrder.create({
      data: {
        companyId: company.id,
        customerId: customers[0].id,
        code: "SO-0001",
        totalAmount: 149.95,
        items: {
          create: [
            { productId: products[0].id, quantity: 5, unitPrice: 19.99 },
            { productId: products[2].id, quantity: 10, unitPrice: 5.5 },
          ],
        },
      },
    }),
  );

  await db.contract.create({
    data: {
      companyId: company.id,
      customerId: customers[1].id,
      title: "Annual Supply Agreement",
      status: "ACTIVE",
      value: 12000,
      startDate: new Date(new Date().getFullYear(), 0, 1),
    },
  });

  // --- Finance ---
  await db.$transaction((tx) =>
    tx.invoice.create({
      data: {
        companyId: company.id,
        customerId: customers[0].id,
        type: "SALES",
        code: "INV-0001",
        totalAmount: 149.95,
        lines: {
          create: [{ description: "Order " + order.code, quantity: 1, unitPrice: 149.95 }],
        },
      },
    }),
  );

  const revenueCategory = await db.transactionCategory.create({
    data: { companyId: company.id, name: "Sales Revenue", type: "INCOME" },
  });
  const rentCategory = await db.transactionCategory.create({
    data: { companyId: company.id, name: "Office Rent", type: "EXPENSE" },
  });
  await db.transaction.create({
    data: {
      companyId: company.id,
      type: "INCOME",
      amount: 149.95,
      categoryId: revenueCategory.id,
      description: "Payment for " + order.code,
    },
  });
  await db.transaction.create({
    data: {
      companyId: company.id,
      type: "EXPENSE",
      amount: 800,
      categoryId: rentCategory.id,
      description: "Monthly office rent",
    },
  });

  // --- HR ---
  const employees = await Promise.all([
    db.employee.create({
      data: {
        companyId: company.id,
        employeeCode: "EMP-001",
        fullName: "Alice Nguyen",
        email: "alice@acmedemo.example",
        position: "Sales Manager",
        department: "Sales",
        baseSalary: 3500,
        hireDate: new Date(new Date().getFullYear() - 1, 5, 1),
      },
    }),
    db.employee.create({
      data: {
        companyId: company.id,
        employeeCode: "EMP-002",
        fullName: "Bao Tran",
        email: "bao@acmedemo.example",
        position: "Warehouse Lead",
        department: "Operations",
        baseSalary: 2800,
        hireDate: new Date(new Date().getFullYear() - 2, 2, 15),
      },
    }),
  ]);

  const today = new Date();
  const todayDateOnly = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  for (const employee of employees) {
    await db.attendance.create({
      data: { companyId: company.id, employeeId: employee.id, date: todayDateOnly, status: "PRESENT" },
    });
  }

  await db.payroll.create({
    data: {
      companyId: company.id,
      employeeId: employees[0].id,
      periodStart: new Date(today.getFullYear(), today.getMonth(), 1),
      periodEnd: new Date(today.getFullYear(), today.getMonth() + 1, 0),
      baseSalary: 3500,
      bonus: 200,
      deductions: 0,
      netPay: 3700,
    },
  });

  console.log("Sample business data seeded across CRM, Inventory, Finance, and HR.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.$disconnect();
  });
