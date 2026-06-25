import { Sidebar } from "@/components/layout/sidebar";
import { Navbar } from "@/components/layout/navbar";
import QueryProvider from "@/components/providers/query-provider";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth/auth-options";
import { redirect } from "next/navigation";
import { PrismaClient as PlatformClient } from "@prisma/client-platform";

export default async function TenantLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  
  if (!session || !session.user) {
    redirect('/login');
  }

  // Ambil data tenant dan plan
  const platformDb = new PlatformClient();
  let activeModules: string[] = [];
  
  if (session.user.tenant_id) {
    const tenant = await platformDb.tenant.findUnique({
      where: { id: session.user.tenant_id },
      include: { plan: true }
    });
    
    if (tenant?.plan?.max_modules) {
      activeModules = JSON.parse(tenant.plan.max_modules as string);
    }
  }

  return (
    <QueryProvider>
      <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
        <Sidebar activeModules={activeModules} userRole={session.user.role} />
        <div className="flex flex-col">
          <Navbar userEmail={session.user.email} userRole={session.user.role} />
          <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
            {children}
          </main>
        </div>
      </div>
    </QueryProvider>
  );
}
