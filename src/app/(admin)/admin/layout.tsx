import Link from "next/link";
import { LayoutDashboard, Users, Building, CreditCard, Settings, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";

import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth/auth-options";
import { redirect } from "next/navigation";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  if (!session || session.user?.role !== 'super_admin') {
    redirect('/login');
  }

  return (
    <div className="flex min-h-screen w-full bg-slate-50 dark:bg-slate-900">
      <aside className="w-64 flex-col hidden md:flex border-r bg-white dark:bg-slate-950">
        <div className="p-6 border-b">
          <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-red-600 to-orange-500">
            God Mode Admin
          </h1>
          <p className="text-xs text-muted-foreground">Platform Override Control</p>
        </div>
        <nav className="flex-1 space-y-1 p-4">
          <Link href="/admin">
            <Button variant="ghost" className="w-full justify-start text-red-600 dark:text-red-400 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/50">
              <LayoutDashboard className="mr-3 h-5 w-5" /> Overview
            </Button>
          </Link>
          <Link href="/admin/tenants">
            <Button variant="ghost" className="w-full justify-start">
              <Building className="mr-3 h-5 w-5" /> Tenants
            </Button>
          </Link>
          <Button variant="ghost" className="w-full justify-start" disabled>
            <Users className="mr-3 h-5 w-5" /> Users
          </Button>
          <Button variant="ghost" className="w-full justify-start" disabled>
            <CreditCard className="mr-3 h-5 w-5" /> Billings
          </Button>
          <Button variant="ghost" className="w-full justify-start" disabled>
            <Settings className="mr-3 h-5 w-5" /> Settings
          </Button>
        </nav>
        <div className="p-4 border-t">
           <form action="/api/auth/signout" method="POST">
            <Button variant="outline" className="w-full justify-start text-destructive" type="submit">
              <LogOut className="mr-3 h-5 w-5" /> Eject
            </Button>
          </form>
        </div>
      </aside>
      <main className="flex-1 p-8 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
