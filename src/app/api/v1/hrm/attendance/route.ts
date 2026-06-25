import { NextRequest, NextResponse } from "next/server";
import { resolveTenant } from "@/lib/tenant/resolver";
import { z } from "zod";

const attendanceSchema = z.object({
  employee_id: z.string(),
  date: z.string(),
  status: z.string().default("present"),
  notes: z.string().optional().or(z.literal("")),
});

export async function GET(req: NextRequest) {
  try {
    const { db } = await resolveTenant();
    if (!db) {
      return NextResponse.json({ success: false, error: "Tenant not found" }, { status: 404 });
    }

    const { searchParams } = new URL(req.url);
    const date = searchParams.get("date");

    const attendances = await db.attendance.findMany({
      where: date ? { date: new Date(date) } : undefined,
      include: {
        employee: true,
      },
      orderBy: { created_at: "desc" },
    });

    return NextResponse.json({ success: true, data: attendances });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { db } = await resolveTenant();
    if (!db) {
      return NextResponse.json({ success: false, error: "Tenant not found" }, { status: 404 });
    }

    const body = await req.json();
    const parsed = attendanceSchema.parse(body);

    const attendance = await db.attendance.create({
      data: {
        employee_id: parsed.employee_id,
        date: new Date(parsed.date),
        status: parsed.status,
      },
      include: {
        employee: true,
      }
    });

    return NextResponse.json({ success: true, data: attendance }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
