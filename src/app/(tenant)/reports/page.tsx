"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, FileText, PieChart, TrendingUp } from "lucide-react";

export default function ReportsPage() {
  const handleExportCSV = (reportName: string) => {
    // Basic client-side CSV export simulation
    const csvContent = "data:text/csv;charset=utf-8,ID,Name,Value\n1,Test Data,100";
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${reportName}_export.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Reports & Analytics</h1>
          <p className="text-muted-foreground">Generate comprehensive reports and export data.</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Financial Summary
            </CardTitle>
            <CardDescription>Income, expenses, and net profit over time.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button className="w-full" onClick={() => handleExportCSV("financial_summary")}>
              <Download className="mr-2 h-4 w-4" /> Export CSV
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChart className="h-5 w-5 text-primary" />
              Sales & Inventory
            </CardTitle>
            <CardDescription>Sales velocity and current stock valuations.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button className="w-full" onClick={() => handleExportCSV("sales_inventory")}>
              <Download className="mr-2 h-4 w-4" /> Export CSV
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" />
              HR & Payroll
            </CardTitle>
            <CardDescription>Employee attendance and payroll expenses.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button className="w-full" onClick={() => handleExportCSV("hr_payroll")}>
              <Download className="mr-2 h-4 w-4" /> Export CSV
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
