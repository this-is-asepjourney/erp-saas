import { PrismaClient as PlatformClient } from "@prisma/client-platform";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity, Users, Building, DollarSign } from "lucide-react";

export const revalidate = 0; // Don't cache admin stats

export default async function AdminDashboardPage() {
  const platformDb = new PlatformClient();

  // "God mode" stats
  const totalTenants = await platformDb.tenant.count();
  const totalUsers = await platformDb.globalUser.count();
  const activeSubscriptions = await platformDb.subscription.count({
    where: { status: "active" }
  });

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Platform Command Center</h2>
        <p className="text-muted-foreground mt-1">Super Admin Overview</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-l-4 border-l-red-500 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Tenants</CardTitle>
            <Building className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{totalTenants}</div>
            <p className="text-xs text-muted-foreground mt-1">Workspaces created</p>
          </CardContent>
        </Card>
        
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{totalUsers}</div>
            <p className="text-xs text-muted-foreground mt-1">Across all tenants</p>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Subscriptions</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{activeSubscriptions}</div>
            <p className="text-xs text-muted-foreground mt-1">Currently paying/trialing</p>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Platform Health</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-500">100%</div>
            <p className="text-xs text-muted-foreground mt-1">All systems operational</p>
          </CardContent>
        </Card>
      </div>
      
      <Card className="col-span-4 mt-8">
        <CardHeader>
          <CardTitle>System Log (Mock)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4 font-mono text-sm">
            <div className="flex items-center text-green-600">
              <span className="w-24 text-muted-foreground">10:00:01</span>
              <span>[SYSTEM] Proxy successfully routed admin check.</span>
            </div>
            <div className="flex items-center text-blue-600">
              <span className="w-24 text-muted-foreground">09:45:22</span>
              <span>[AUTH] SuperAdmin logged in successfully.</span>
            </div>
            <div className="flex items-center text-muted-foreground">
              <span className="w-24">09:00:00</span>
              <span>[CRON] Daily subscription check completed.</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
