import { PrismaClient as PlatformClient } from "@prisma/client-platform";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Check, Star, Zap, Shield, ArrowRight } from "lucide-react";

export const revalidate = 3600;

export default async function PricingPage() {
  const platformDb = new PlatformClient();
  const plans = await platformDb.plan.findMany({
    orderBy: { price: "asc" },
  });

  return (
    <div className="relative flex flex-col items-center justify-center min-h-screen bg-slate-950 text-slate-50 py-24 px-4 overflow-hidden">
      {/* Background Gradients */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] opacity-20 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 blur-[100px] rounded-full" />
      </div>

      <div className="relative z-10 text-center mb-16 space-y-4">
        <div className="inline-flex items-center rounded-full border border-slate-800 bg-slate-900/50 px-3 py-1 text-sm font-medium text-slate-300 backdrop-blur-xl mb-4">
          <Star className="mr-2 h-4 w-4 text-yellow-500" />
          Mulai Transformasi Bisnis Anda
        </div>
        <h1 className="text-5xl font-extrabold tracking-tight sm:text-7xl bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-slate-400">
          Pilih Kekuatan Anda.
        </h1>
        <p className="text-xl text-slate-400 max-w-2xl mx-auto font-light">
          Platform SaaS Multi-Tenant dengan arsitektur masa depan. Skalakan operasional ERP Anda tanpa batas, bayar sesuai pertumbuhan.
        </p>
      </div>

      <div className="relative z-10 grid gap-8 md:grid-cols-3 max-w-7xl mx-auto w-full items-center">
        {plans.map((plan) => {
          const modules = JSON.parse(plan.max_modules as string);
          const isPopular = plan.name === "Professional";
          
          return (
            <div 
              key={plan.id} 
              className={`relative group rounded-3xl transition-all duration-500 hover:-translate-y-2 ${isPopular ? 'md:-mt-8 md:mb-8' : ''}`}
            >
              {/* Highlight Border for Popular Plan */}
              {isPopular && (
                <div className="absolute -inset-[2px] rounded-3xl bg-gradient-to-b from-indigo-500 to-purple-600 opacity-100 blur-sm group-hover:opacity-100 transition duration-500" />
              )}
              
              <Card className={`relative flex flex-col h-full rounded-3xl border-slate-800 bg-slate-900/80 backdrop-blur-xl text-slate-100 overflow-hidden ${isPopular ? 'shadow-2xl shadow-indigo-500/20' : 'shadow-xl'}`}>
                {isPopular && (
                  <div className="absolute top-0 right-0 bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-xs font-bold px-3 py-1 rounded-bl-lg rounded-tr-3xl z-20 flex items-center">
                    <Zap className="w-3 h-3 mr-1 fill-white" /> MOST POPULAR
                  </div>
                )}
                
                <CardHeader className="p-8 pb-4">
                  <CardTitle className="text-2xl font-bold flex items-center gap-2">
                    {plan.name}
                  </CardTitle>
                  <CardDescription className="text-slate-400 mt-2">
                    {isPopular ? "Paket optimal untuk bisnis menengah." : "Pilihan terbaik untuk memulai."}
                  </CardDescription>
                  <div className="mt-6 flex items-baseline">
                    <span className="text-5xl font-extrabold tracking-tight">
                      Rp {Number(plan.price).toLocaleString('id-ID')}
                    </span>
                    <span className="text-slate-400 ml-2 font-medium">/{plan.billing}</span>
                  </div>
                </CardHeader>
                
                <CardContent className="flex-1 p-8 pt-6">
                  <ul className="space-y-4">
                    <li className="flex items-start gap-3">
                      <div className="rounded-full bg-indigo-500/10 p-1 mt-0.5">
                        <Check className="h-4 w-4 text-indigo-400" strokeWidth={3} />
                      </div>
                      <span className="text-slate-300 font-medium">
                        Hingga <strong className="text-white">{plan.max_users}</strong> Pengguna Aktif
                      </span>
                    </li>
                    <li className="flex items-start gap-3">
                      <div className="rounded-full bg-indigo-500/10 p-1 mt-0.5">
                        <Shield className="h-4 w-4 text-indigo-400" strokeWidth={3} />
                      </div>
                      <span className="text-slate-300 font-medium">
                        Isolasi Database (Tenant-Level)
                      </span>
                    </li>
                    <div className="pt-4 pb-2 text-xs font-bold text-slate-500 uppercase tracking-wider">Modul Tersedia</div>
                    {modules.map((mod: string) => (
                      <li key={mod} className="flex items-start gap-3">
                        <div className="rounded-full bg-emerald-500/10 p-1 mt-0.5">
                          <Check className="h-4 w-4 text-emerald-400" strokeWidth={3} />
                        </div>
                        <span className="capitalize text-slate-300">{mod} Management</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
                
                <CardFooter className="p-8 pt-0 mt-auto">
                  <Link href={`/register?plan=${plan.id}`} className="w-full">
                    <Button 
                      className={`w-full h-12 rounded-xl font-bold text-base transition-all ${isPopular ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/30' : 'bg-slate-800 hover:bg-slate-700 text-white'}`}
                    >
                      Mulai Sekarang <ArrowRight className="ml-2 w-4 h-4" />
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            </div>
          );
        })}
      </div>
      
      {/* Decorative Bottom Glow */}
      <div className="absolute bottom-0 w-full h-[300px] bg-gradient-to-t from-slate-900 to-transparent pointer-events-none z-0" />
    </div>
  );
}
