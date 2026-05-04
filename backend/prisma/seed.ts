/**
 * Seed Script — populates the database with realistic sample data.
 * Run with: npm run db:seed
 *
 * Uses upsert() so the seed is idempotent — safe to run multiple times.
 */
import { PrismaClient, Role, Status, PaymentCycle } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // --- Admin user first (we need alice's id as the tenant key) ---
  const adminPassword = await bcrypt.hash("admin123", 10);
  const memberPassword = await bcrypt.hash("member123", 10);

  // Alice is the admin; her id becomes the adminId for all her tenant data
  const aliceBase = await prisma.user.upsert({
    where: { email: "alice@company.com" },
    update: { passwordHash: adminPassword },
    create: { name: "Alice Admin", email: "alice@company.com", role: Role.ADMIN, passwordHash: adminPassword },
  });
  // Ensure adminId = own id for the admin record
  const alice = await prisma.user.update({
    where: { id: aliceBase.id },
    data: { adminId: aliceBase.id },
  });

  // --- Departments (scoped to alice's tenant) ---
  const departmentNames = [
    "Engineering",
    "HR",
    "Finance",
    "Marketing",
    "Operations",
    "Legal",
  ];

  const departments = await Promise.all(
    departmentNames.map((name) =>
      prisma.department.upsert({
        where: { name_adminId: { name, adminId: alice.id } },
        update: {},
        create: { name, adminId: alice.id },
      })
    )
  );

  const deptMap = Object.fromEntries(departments.map((d) => [d.name, d]));
  console.log(`✅ Departments: ${departments.map((d) => d.name).join(", ")}`);

  // --- Members (scoped to alice's tenant) ---
  const bob = await prisma.user.upsert({
    where: { email: "bob@company.com" },
    update: { passwordHash: memberPassword, adminId: alice.id },
    create: { name: "Bob Member", email: "bob@company.com", role: Role.MEMBER, passwordHash: memberPassword, adminId: alice.id },
  });

  const carol = await prisma.user.upsert({
    where: { email: "carol@company.com" },
    update: { passwordHash: memberPassword, adminId: alice.id },
    create: { name: "Carol Ops", email: "carol@company.com", role: Role.MEMBER, passwordHash: memberPassword, adminId: alice.id },
  });

  console.log(`✅ Users: ${alice.name}, ${bob.name}, ${carol.name}`);

  // --- Subscriptions ---
  const subscriptions = [
    {
      tool_name: "Slack",
      vendor: "Salesforce",
      plan: "Business+",
      start_date: new Date("2024-01-01"),
      renewal_date: new Date("2025-01-01"),
      payment_cycle: PaymentCycle.YEARLY,
      status: Status.ACTIVE,
      seats: 150,
      cost: 12.5,
      ownerId: alice.id,
      adminId: alice.id,
      deptNames: ["Engineering", "HR", "Finance"],
    },
    {
      tool_name: "GitHub",
      vendor: "Microsoft",
      plan: "Enterprise",
      start_date: new Date("2024-02-01"),
      renewal_date: new Date("2025-02-01"),
      payment_cycle: PaymentCycle.YEARLY,
      status: Status.ACTIVE,
      seats: 80,
      cost: 21.0,
      ownerId: alice.id,
      adminId: alice.id,
      deptNames: ["Engineering"],
    },
    {
      tool_name: "HubSpot",
      vendor: "HubSpot Inc",
      plan: "Marketing Hub Pro",
      start_date: new Date("2024-03-01"),
      renewal_date: new Date("2024-06-01"),
      payment_cycle: PaymentCycle.MONTHLY,
      status: Status.EXPIRED,
      seats: 20,
      cost: 890.0,
      ownerId: bob.id,
      adminId: alice.id,
      deptNames: ["Marketing"],
    },
    {
      tool_name: "Notion",
      vendor: "Notion Labs",
      plan: "Business",
      start_date: new Date("2024-04-01"),
      renewal_date: new Date("2025-04-01"),
      payment_cycle: PaymentCycle.YEARLY,
      status: Status.TRIAL,
      seats: 50,
      cost: 15.0,
      ownerId: bob.id,
      adminId: alice.id,
      deptNames: ["Engineering", "Operations"],
    },
    {
      tool_name: "Zoom",
      vendor: "Zoom Video Communications",
      plan: "Business",
      start_date: new Date("2024-01-15"),
      renewal_date: new Date("2025-01-15"),
      payment_cycle: PaymentCycle.YEARLY,
      status: Status.ACTIVE,
      seats: 200,
      cost: 20.0,
      ownerId: carol.id,
      adminId: alice.id,
      deptNames: ["Engineering", "HR", "Finance", "Marketing", "Operations"],
    },
    {
      tool_name: "Figma",
      vendor: "Figma Inc",
      plan: "Organization",
      start_date: new Date("2024-05-01"),
      renewal_date: new Date("2025-05-01"),
      payment_cycle: PaymentCycle.YEARLY,
      status: Status.PAUSED,
      seats: 30,
      cost: 45.0,
      ownerId: carol.id,
      adminId: alice.id,
      deptNames: ["Engineering", "Marketing"],
    },
  ];

  for (const sub of subscriptions) {
    const { deptNames, ...subData } = sub;
    await prisma.subscription.upsert({
      where: {
        tool_name_vendor_adminId: {
          tool_name: subData.tool_name,
          vendor: subData.vendor,
          adminId: subData.adminId,
        },
      },
      update: {},
      create: {
        ...subData,
        departments: {
          connect: deptNames.map((name) => ({ id: deptMap[name].id })),
        },
      },
    });
  }

  console.log(`✅ Subscriptions: ${subscriptions.map((s) => s.tool_name).join(", ")}`);
  console.log("🎉 Database seeded successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
