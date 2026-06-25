import { NextResponse } from "next/server";
import { platformDb } from "@/lib/db/platform";

export async function GET() {
  try {
    // 1. Check if demo tenant already exists
    const existing = await platformDb.tenant.findUnique({
      where: { slug: "demo" }
    });

    if (existing) {
      return NextResponse.json({ message: "Demo tenant already exists", tenant: existing });
    }

    // 2. Create Plan
    const plan = await platformDb.plan.create({
      data: {
        name: "Enterprise",
        price: 0,
        billing: "monthly",
        max_users: 100,
        max_modules: JSON.stringify(["finance", "sales", "inventory", "hrm"]),
      }
    });

    // 3. Create Demo Tenant
    const tenant = await platformDb.tenant.create({
      data: {
        name: "Demo Corporation",
        slug: "demo",
        schema_name: "tenant_demo",
        plan_id: plan.id,
        status: "active",
      }
    });

    // 4. Create Global User
    await platformDb.globalUser.create({
      data: {
        email: "admin@demo.com",
        password: "hashed_password_here", // Should be hashed in real app
        tenant_id: tenant.id,
        role: "tenant_owner",
      }
    });

    // Catatan: Pada implementasi nyata, di sini kita harus menjalankan
    // proses pembuatan database `tenant_demo` di MySQL dan mem-push schema
    // `schema-tenant.prisma` ke dalamnya secara programatis (misal via child_process).

    return NextResponse.json({ 
      success: true, 
      message: "Demo tenant created successfully in platform db", 
      tenant 
    });

  } catch (error: any) {
    console.error("Setup demo error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
