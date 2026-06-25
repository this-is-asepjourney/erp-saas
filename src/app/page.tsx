import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-zinc-50 dark:bg-zinc-950 font-sans">
      <header className="flex items-center justify-between px-6 py-4 border-b bg-white dark:bg-zinc-900">
        <div className="text-xl font-bold tracking-tighter">ERP SaaS</div>
        <nav className="flex gap-4">
          <Link href="/dashboard">
            <Button variant="outline">Go to Dashboard</Button>
          </Link>
        </nav>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center p-6 text-center">
        <h1 className="text-5xl font-extrabold tracking-tight mb-6 text-zinc-900 dark:text-white">
          Manage Your Business Effectively
        </h1>
        <p className="text-lg text-zinc-600 dark:text-zinc-400 max-w-2xl mb-8">
          A modern, multi-tenant ERP solution for handling finance, inventory, sales, and HR. 
          Deploy anywhere with Dokploy and control your data.
        </p>
        <div className="flex gap-4">
          <Link href="/dashboard">
            <Button size="lg" className="px-8">Get Started</Button>
          </Link>
        </div>
      </main>

      <footer className="py-6 text-center text-zinc-500 border-t bg-white dark:bg-zinc-900">
        <p>© {new Date().getFullYear()} ERP SaaS Platform. All rights reserved.</p>
      </footer>
    </div>
  );
}
