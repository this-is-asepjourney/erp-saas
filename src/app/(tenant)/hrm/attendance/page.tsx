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

type Attendance = {
  id: string;
  employee: { name: string; department: string | null };
  date: string;
  status: string;
  notes: string | null;
};

export default function AttendancePage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["attendance"],
    queryFn: async () => {
      const res = await fetch("/api/v1/hrm/attendance");
      const result = await res.json();
      if (!result.success) throw new Error(result.error);
      return result.data as Attendance[];
    },
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Attendance</h1>
          <p className="text-muted-foreground">Monitor employee daily attendance and leaves.</p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" /> Record Attendance
        </Button>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Employee Name</TableHead>
              <TableHead>Department</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Notes</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading && (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-10">
                  <Loader2 className="h-6 w-6 animate-spin mx-auto text-muted-foreground" />
                </TableCell>
              </TableRow>
            )}
            {error && (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-10 text-destructive">
                  Failed to load attendance records.
                </TableCell>
              </TableRow>
            )}
            {data && data.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-10 text-muted-foreground">
                  No attendance records found. Create one to get started.
                </TableCell>
              </TableRow>
            )}
            {data && data.map((record) => (
              <TableRow key={record.id}>
                <TableCell className="font-medium">{record.employee?.name || "Unknown"}</TableCell>
                <TableCell>{record.employee?.department || "-"}</TableCell>
                <TableCell>{new Date(record.date).toLocaleDateString()}</TableCell>
                <TableCell>
                  <Badge variant={
                    record.status === "present" ? "default" : 
                    record.status === "absent" ? "destructive" : "secondary"
                  }>
                    {record.status}
                  </Badge>
                </TableCell>
                <TableCell>{record.notes || "-"}</TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="sm">Edit</Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
