import { headers } from 'next/headers';
import { platformDb } from '@/lib/db/platform';
import { getTenantDb } from '@/lib/db/tenant';

export async function resolveTenant() {
  const headersList = await headers();
  const slug = headersList.get('x-tenant-slug');

  if (!slug) throw new Error('Tenant slug not found');

  const tenant = await platformDb.tenant.findUnique({
    where: { slug },
    include: { subscriptions: true }
  });

  if (!tenant || tenant.status === 'suspended') {
    throw new Error('Tenant not found or suspended');
  }

  // Dapatkan Prisma client yang terhubung ke schema tenant
  const db = getTenantDb(tenant.schema_name);

  return { tenant, db };
}
