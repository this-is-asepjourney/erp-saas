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

type Journal = {
  id: string;
  number: string;
  date: string;
  desc: string;
  status: string;
  amount: string;
};

export default function JournalPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["journals"],
    queryFn: async () => {
      const res = await fetch("/api/v1/finance/journal");
      const result = await res.json();
      if (!result.success) throw new Error(result.error);
      return result.data as Journal[];
    },
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Journal Entries</h1>
          <p className="text-muted-foreground">Record and view general journal transactions.</p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" /> New Entry
        </Button>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[120px]">Entry No</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Total Amount (Rp)</TableHead>
              <TableHead>Status</TableHead>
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
                  Failed to load journal entries.
                </TableCell>
              </TableRow>
            )}
            {data && data.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-10 text-muted-foreground">
                  No journal entries found.
                </TableCell>
              </TableRow>
            )}
            {data && data.map((journal) => (
              <TableRow key={journal.id}>
                <TableCell className="font-medium">{journal.number}</TableCell>
                <TableCell>{journal.date}</TableCell>
                <TableCell>{journal.desc}</TableCell>
                <TableCell>{journal.amount}</TableCell>
                <TableCell>
                  <Badge variant={journal.status === "Posted" ? "default" : "outline"}>
                    {journal.status}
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
