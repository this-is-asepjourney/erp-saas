import { headers } from "next/headers";
import { resolveTenant } from "@/lib/tenant/resolver";

export default async function DashboardPage() {
  // Secara normal kita memanggil resolveTenant(), tapi untuk development jika DB gagal:
  // let tenantName = "Demo Corp";
  // try {
  //   const { tenant } = await resolveTenant();
  //   tenantName = tenant.name;
  // } catch(e) {
  //   console.log("Tenant not resolved in DB yet, using default");
  // }

  return (
    <>
      <div className="flex items-center">
        <h1 className="text-lg font-semibold md:text-2xl">Dashboard</h1>
      </div>
      <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed shadow-sm">
        <div className="flex flex-col items-center gap-1 text-center">
          <h3 className="text-2xl font-bold tracking-tight">
            Welcome to ERP SaaS
          </h3>
          <p className="text-sm text-muted-foreground">
            Your tenant workspace is ready. You can start managing your business here.
          </p>
        </div>
      </div>
    </>
  );
}
