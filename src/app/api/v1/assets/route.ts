import { NextRequest, NextResponse } from "next/server";
import { resolveTenant } from "@/lib/tenant/resolver";
import { z } from "zod";

const assetSchema = z.object({
  code: z.string().min(2),
  name: z.string().min(2),
  category: z.string().optional().or(z.literal("")),
  purchase_date: z.string(),
  purchase_price: z.coerce.number().min(0),
});

export async function GET(req: NextRequest) {
  try {
    const { db } = await resolveTenant();
    if (!db) {
      return NextResponse.json({ success: false, error: "Tenant not found" }, { status: 404 });
    }

    const assets = await db.asset.findMany({
      orderBy: { created_at: "desc" },
    });

    return NextResponse.json({ success: true, data: assets });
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
    const parsed = assetSchema.parse(body);

    const asset = await db.asset.create({
      data: {
        code: parsed.code,
        name: parsed.name,
        category: parsed.category || null,
        purchase_date: new Date(parsed.purchase_date),
        purchase_cost: parsed.purchase_price, // Assuming parsed payload still uses purchase_price for now, or change both
        current_value: parsed.purchase_price, // Initial value is purchase cost
        status: "active",
      },
    });

    return NextResponse.json({ success: true, data: asset }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
