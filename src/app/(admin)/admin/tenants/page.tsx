import { PrismaClient as PlatformClient } from "@prisma/client-platform";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShieldAlert, RefreshCcw, Ban } from "lucide-react";

export const revalidate = 0;

export default async function AdminTenantsPage() {
  const platformDb = new PlatformClient();
  const tenants = await platformDb.tenant.findMany({
    include: {
      plan: true,
      _count: {
        select: { users: true }
      }
    },
    orderBy: { created_at: 'desc' }
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Tenant Control</h2>
          <p className="text-muted-foreground">Manage all workspaces across the platform.</p>
        </div>
      </div>

      <div className="border rounded-md bg-white dark:bg-slate-950">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Tenant Name</TableHead>
              <TableHead>Subdomain / Slug</TableHead>
              <TableHead>Plan</TableHead>
              <TableHead>Users</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">God Mode Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tenants.map((tenant) => (
              <TableRow key={tenant.id}>
                <TableCell className="font-medium">{tenant.name}</TableCell>
                <TableCell className="text-muted-foreground">{tenant.slug}.domain.com</TableCell>
                <TableCell>
                  <Badge variant="outline" className="bg-indigo-50 text-indigo-700 border-indigo-200">
                    {tenant.plan?.name || "None"}
                  </Badge>
                </TableCell>
                <TableCell>{tenant._count.users}</TableCell>
                <TableCell>
                  <Badge variant={tenant.status === "active" ? "default" : "destructive"}>
                    {tenant.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-right space-x-2">
                  <Button variant="outline" size="sm" className="text-orange-600 border-orange-200 hover:bg-orange-50">
                    <RefreshCcw className="w-4 h-4 mr-1" /> Reset Plan
                  </Button>
                  <Button variant="outline" size="sm" className="text-red-600 border-red-200 hover:bg-red-50">
                    <Ban className="w-4 h-4 mr-1" /> Suspend
                  </Button>
                  <Button variant="default" size="sm" className="bg-slate-900 text-white hover:bg-slate-800">
                    <ShieldAlert className="w-4 h-4 mr-1" /> Inspect
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {tenants.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                  No tenants found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
