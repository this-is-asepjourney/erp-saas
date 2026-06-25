import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth/auth-options";
import { PrismaClient as PlatformClient } from "@prisma/client-platform";
import { redirect } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { User, Building, Crown, Mail, Hash, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default async function AccountSettingsPage() {
  const session = await getServerSession(authOptions);
  
  if (!session || !session.user) {
    redirect('/login');
  }

  const platformDb = new PlatformClient();
  
  // Ambil data user
  const dbUser = await platformDb.globalUser.findUnique({
    where: { id: session.user.id },
    include: {
      tenant: {
        include: {
          plan: true
        }
      }
    }
  });

  if (!dbUser) return null;

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Account Settings</h2>
        <p className="text-muted-foreground">Manage your personal account details and preferences.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5 text-indigo-500" />
              Personal Information
            </CardTitle>
            <CardDescription>Your personal profile details.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3 border rounded-lg bg-slate-50 dark:bg-slate-900">
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Email Address</span>
              </div>
              <span className="text-sm text-muted-foreground">{dbUser.email}</span>
            </div>
            
            <div className="flex items-center justify-between p-3 border rounded-lg bg-slate-50 dark:bg-slate-900">
              <div className="flex items-center gap-3">
                <Hash className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Account ID</span>
              </div>
              <span className="text-xs text-muted-foreground font-mono">{dbUser.id}</span>
            </div>

            <div className="flex items-center justify-between p-3 border rounded-lg bg-slate-50 dark:bg-slate-900">
              <div className="flex items-center gap-3">
                <Crown className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">System Role</span>
              </div>
              <Badge variant="secondary" className="capitalize">
                {dbUser.role?.replace('_', ' ') || 'User'}
              </Badge>
            </div>
          </CardContent>
        </Card>

        {dbUser.tenant && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building className="h-5 w-5 text-emerald-500" />
                Workspace Information
              </CardTitle>
              <CardDescription>Details about your current active tenant.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-3 border rounded-lg bg-slate-50 dark:bg-slate-900">
                <span className="text-sm font-medium">Workspace Name</span>
                <span className="text-sm font-bold">{dbUser.tenant.name}</span>
              </div>

              <div className="flex items-center justify-between p-3 border rounded-lg bg-slate-50 dark:bg-slate-900">
                <span className="text-sm font-medium">Subdomain</span>
                <span className="text-sm text-muted-foreground">{dbUser.tenant.slug}.domain.com</span>
              </div>

              <div className="flex items-center justify-between p-3 border rounded-lg bg-slate-50 dark:bg-slate-900">
                <span className="text-sm font-medium">Current Plan</span>
                <Badge variant="outline" className="bg-emerald-50 text-emerald-600 border-emerald-200">
                  {dbUser.tenant.plan?.name || "None"}
                </Badge>
              </div>

              {dbUser.tenant.plan && (
                <div className="p-4 border rounded-lg bg-indigo-50 dark:bg-indigo-950/20 border-indigo-100">
                  <h4 className="text-sm font-semibold text-indigo-900 dark:text-indigo-300 mb-2">Active Modules</h4>
                  <ul className="grid grid-cols-2 gap-2">
                    {JSON.parse(dbUser.tenant.plan.max_modules as string).map((mod: string) => (
                      <li key={mod} className="flex items-center gap-2 text-xs text-indigo-700 dark:text-indigo-400 capitalize">
                        <CheckCircle2 className="h-3 w-3" /> {mod}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
