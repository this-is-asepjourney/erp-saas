import { NextRequest, NextResponse } from "next/server";
import { resolveTenant } from "@/lib/tenant/resolver";
import { z } from "zod";

const logSchema = z.object({
  action: z.string(),
  entity: z.string(),
  entity_id: z.string(),
  user_id: z.string().optional(),
  details: z.any().optional(),
});

export async function GET(req: NextRequest) {
  try {
    const { db } = await resolveTenant();
    if (!db) {
      return NextResponse.json({ success: false, error: "Tenant not found" }, { status: 404 });
    }

    const logs = await db.auditLog.findMany({
      orderBy: { created_at: "desc" },
      take: 100, // limit to 100 recent logs
    });

    return NextResponse.json({ success: true, data: logs });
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
    const parsed = logSchema.parse(body);

    const log = await db.auditLog.create({
      data: {
        action: parsed.action,
        entity: parsed.entity,
        entity_id: parsed.entity_id,
        user_id: parsed.user_id || null,
        details: parsed.details || {},
      },
    });

    return NextResponse.json({ success: true, data: log }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
