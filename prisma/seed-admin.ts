import { PrismaClient as PlatformClient } from "@prisma/client-platform";
import bcrypt from "bcryptjs";

const platformDb = new PlatformClient();

async function main() {
  const email = "admin@erp-saas.com";
  const password = "passwordkuat";

  const existingAdmin = await platformDb.globalUser.findUnique({
    where: { email }
  });

  if (existingAdmin) {
    console.log(`[SEED] Admin ${email} already exists.`);
    return;
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const admin = await platformDb.globalUser.create({
    data: {
      email,
      password: hashedPassword,
      role: "super_admin",
      // No tenant_id because super admin is system-wide
    }
  });

  console.log(`[SEED] Super Admin created successfully!`);
  console.log(`Email: ${admin.email}`);
  console.log(`Password: ${password}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await platformDb.$disconnect();
  });
