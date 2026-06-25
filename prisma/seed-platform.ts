import { PrismaClient } from "../node_modules/@prisma/client-platform";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding platform database...");

  // Seed Plans
  const plans = [
    {
      name: "Starter",
      price: 0,
      billing: "monthly",
      max_users: 5,
      max_modules: JSON.stringify(["finance", "inventory"]),
    },
    {
      name: "Professional",
      price: 499000,
      billing: "monthly",
      max_users: 25,
      max_modules: JSON.stringify(["finance", "inventory", "sales", "purchasing"]),
    },
    {
      name: "Enterprise",
      price: 1999000,
      billing: "monthly",
      max_users: 9999,
      max_modules: JSON.stringify(["finance", "inventory", "sales", "purchasing", "hrm", "assets", "reports"]),
    },
  ];

  for (const plan of plans) {
    const existing = await prisma.plan.findFirst({ where: { name: plan.name } });
    if (!existing) {
      await prisma.plan.create({ data: plan });
      console.log(`Created plan: ${plan.name}`);
    } else {
      console.log(`Plan already exists: ${plan.name}`);
    }
  }

  console.log("Platform database seeding completed.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
