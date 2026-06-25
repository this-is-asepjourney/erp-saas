import Link from "next/link";
import {
  LayoutDashboard,
  Wallet,
  ShoppingCart,
  Package,
  Users,
  Settings,
  Archive,
  BarChart3,
  Monitor
} from "lucide-react";

const navItems = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard, module: "core" },
  { name: "Finance", href: "/finance", icon: Wallet, module: "finance" },
  { name: "Sales", href: "/sales", icon: ShoppingCart, module: "sales" },
  { name: "Purchasing", href: "/purchasing", icon: Package, module: "purchasing" },
  { name: "Inventory", href: "/inventory", icon: Archive, module: "inventory" },
  { name: "HRM", href: "/hrm", icon: Users, module: "hrm" },
  { name: "Assets", href: "/assets", icon: Monitor, module: "assets" },
  { name: "Reports", href: "/reports", icon: BarChart3, module: "core" },
  { name: "Settings", href: "/settings/account", icon: Settings, module: "core" },
];

export function Sidebar({ activeModules = [], userRole = "tenant_user" }: { activeModules?: string[], userRole?: string | null }) {
  // Filter navItems berdasarkan role dan activeModules (dari Plan)
  const filteredNavItems = navItems.filter(item => {
    // Selalu tampilkan modul core (dashboard, laporan dasar, setelan)
    if (item.module === "core") return true;
    
    // Jika bukan core, pastikan paket/plan tenant meng-cover modul ini
    return activeModules.includes(item.module);
  });

  return (
    <aside className="w-64 border-r bg-muted/20 hidden md:block">
      <div className="flex h-full max-h-screen flex-col gap-2">
        <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
          <Link href="/dashboard" className="flex items-center gap-2 font-semibold">
            <Package className="h-6 w-6" />
            <span className="">ERP SaaS</span>
          </Link>
        </div>
        <div className="flex-1 overflow-auto py-2">
          <nav className="grid items-start px-2 text-sm font-medium lg:px-4">
            {filteredNavItems.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary hover:bg-muted"
              >
                <item.icon className="h-4 w-4" />
                {item.name}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </aside>
  );
}
