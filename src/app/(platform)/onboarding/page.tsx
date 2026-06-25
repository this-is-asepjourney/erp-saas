"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function OnboardingPage() {
  const router = useRouter();
  const [plans, setPlans] = useState<any[]>([]);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [planId, setPlanId] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  // Auto-generate slug from name
  useEffect(() => {
    if (name) {
      setSlug(name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""));
    }
  }, [name]);

  useEffect(() => {
    // We fetch plans via a small inline API call or just mock it since this is client-side.
    // Let's create an API to fetch plans or just fetch them here directly. 
    // Wait, we don't have an API for GET plans yet. Let's write it in a moment.
    fetch("/api/v1/platform/plans")
      .then(res => res.json())
      .then(data => {
        if (data.success) setPlans(data.data);
      })
      .catch(err => console.error("Failed to load plans", err));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const res = await fetch("/api/v1/platform/tenants", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, slug, plan_id: planId }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to create tenant");
      }

      // If successful, redirect to their new tenant domain!
      // In local dev, subdomain might not work cleanly without hosts file, but we'll try to redirect.
      // If rootDomain is localhost:3000, we redirect to `http://${slug}.localhost:3000/dashboard`
      const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || "localhost:3000";
      const protocol = rootDomain.includes("localhost") ? "http" : "https";
      window.location.href = `${protocol}://${slug}.${rootDomain}/dashboard`;

    } catch (err: any) {
      setError(err.message || "An unexpected error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-muted/40 py-12">
      <Card className="w-full max-w-lg mx-4">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold tracking-tight">Setup your Workspace</CardTitle>
          <CardDescription>Tell us about your company and select a plan.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name">Company Name</Label>
              <Input
                id="name"
                placeholder="Acme Corp"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="slug">Workspace URL</Label>
              <div className="flex items-center">
                <span className="text-muted-foreground mr-2">https://</span>
                <Input
                  id="slug"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  className="flex-1"
                  required
                />
                <span className="text-muted-foreground ml-2">.domain.com</span>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="plan">Select Plan</Label>
              <Select value={planId} onValueChange={(val) => val && setPlanId(val)} required>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a subscription plan" />
                </SelectTrigger>
                <SelectContent>
                  {plans.map((plan) => (
                    <SelectItem key={plan.id} value={plan.id}>
                      {plan.name} - Rp {Number(plan.price).toLocaleString('id-ID')} / {plan.billing}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            {error && (
              <div className="p-3 rounded-md bg-destructive/15 text-destructive text-sm">
                {error}
              </div>
            )}
            <Button type="submit" className="w-full" disabled={isLoading || !planId}>
              {isLoading ? "Creating workspace..." : "Complete Setup"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
