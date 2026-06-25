"use client";

import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Plus, Loader2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

type Payroll = {
  id: string;
  employee: { name: string; position: string | null };
  period: string;
  basic_salary: number;
  net_salary: number;
  status: string;
};

export default function PayrollPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["payroll"],
    queryFn: async () => {
      const res = await fetch("/api/v1/hrm/payroll");
      const result = await res.json();
      if (!result.success) throw new Error(result.error);
      return result.data as Payroll[];
    },
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Payroll</h1>
          <p className="text-muted-foreground">Manage employee salaries and generate payslips.</p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" /> Run Payroll
        </Button>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Employee Name</TableHead>
              <TableHead>Position</TableHead>
              <TableHead>Period</TableHead>
              <TableHead>Basic Salary</TableHead>
              <TableHead>Net Salary</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading && (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-10">
                  <Loader2 className="h-6 w-6 animate-spin mx-auto text-muted-foreground" />
                </TableCell>
              </TableRow>
            )}
            {error && (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-10 text-destructive">
                  Failed to load payroll records.
                </TableCell>
              </TableRow>
            )}
            {data && data.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-10 text-muted-foreground">
                  No payroll records found. Create one to get started.
                </TableCell>
              </TableRow>
            )}
            {data && data.map((record) => (
              <TableRow key={record.id}>
                <TableCell className="font-medium">{record.employee?.name || "Unknown"}</TableCell>
                <TableCell>{record.employee?.position || "-"}</TableCell>
                <TableCell>{record.period}</TableCell>
                <TableCell>{record.basic_salary}</TableCell>
                <TableCell className="font-bold">{record.net_salary}</TableCell>
                <TableCell>
                  <Badge variant={
                    record.status === "draft" ? "secondary" : "default"
                  }>
                    {record.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="sm">View</Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
