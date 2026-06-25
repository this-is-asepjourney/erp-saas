import { NextResponse } from "next/server";
import { resolveTenant } from "@/lib/tenant/resolver";

export async function GET() {
  try {
    const { db } = await resolveTenant();
    const journals = await db.journalEntry.findMany({
      orderBy: { date: "desc" },
      include: {
        lines: true,
      }
    });

    // Formatting for UI
    const formatted = journals.map(j => {
      // Calculate total debit
      const totalAmount = j.lines.reduce((sum, line) => sum + Number(line.debit || 0), 0);
      return {
        id: j.id,
        number: j.number,
        date: j.date.toISOString().split('T')[0],
        desc: j.description,
        status: j.status === "posted" ? "Posted" : "Draft",
        amount: totalAmount.toLocaleString("id-ID")
      };
    });

    return NextResponse.json({ success: true, data: formatted });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
