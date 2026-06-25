import { NextRequest, NextResponse } from "next/server";
import { resolveTenant } from "@/lib/tenant/resolver";
import { z } from "zod";

const payrollSchema = z.object({
  employee_id: z.string(),
  period: z.string().min(6), // e.g., '2024-06'
  basic_salary: z.coerce.number().min(0),
  allowances: z.coerce.number().min(0).default(0),
  deductions: z.coerce.number().min(0).default(0),
});

export async function GET(req: NextRequest) {
  try {
    const { db } = await resolveTenant();
    if (!db) {
      return NextResponse.json({ success: false, error: "Tenant not found" }, { status: 404 });
    }

    const { searchParams } = new URL(req.url);
    const period = searchParams.get("period");

    const payrolls = await db.payroll.findMany({
      where: period ? { period } : undefined,
      include: {
        employee: true,
      },
      orderBy: { period: "desc" },
    });

    return NextResponse.json({ success: true, data: payrolls });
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
    const parsed = payrollSchema.parse(body);

    const net_salary = parsed.basic_salary + parsed.allowances - parsed.deductions;

    const payroll = await db.payroll.create({
      data: {
        employee_id: parsed.employee_id,
        period: parsed.period,
        basic_salary: parsed.basic_salary,
        allowances: parsed.allowances,
        deductions: parsed.deductions,
        net_salary,
        status: "draft",
      },
      include: {
        employee: true,
      }
    });

    return NextResponse.json({ success: true, data: payroll }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
