import { PrismaClient } from '@prisma/client-platform';

const globalForPrisma = global as unknown as { platformDb: PrismaClient };

export const platformDb =
  globalForPrisma.platformDb ||
  new PrismaClient({
    log: ['query'],
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.platformDb = platformDb;
