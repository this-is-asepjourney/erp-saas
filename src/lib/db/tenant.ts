import { PrismaClient } from '@prisma/client-tenant';

const clients: Record<string, PrismaClient> = {};

export function getTenantDb(schemaName: string): PrismaClient {
  if (!clients[schemaName]) {
    clients[schemaName] = new PrismaClient({
      datasources: {
        db: {
          url: `${process.env.DATABASE_URL}?schema=${schemaName}`,
        },
      },
      log: ['query'],
    });
  }
  return clients[schemaName];
}
