import { NextRequest, NextResponse } from "next/server";
import { resolveTenant } from "@/lib/tenant/resolver";
import { z } from "zod";

const poItemSchema = z.object({
  product_id: z.string(),
  quantity: z.number().min(1),
  unit_price: z.number().min(0),
});

const poSchema = z.object({
  number: z.string().min(2),
  supplier_id: z.string(),
  date: z.string(),
  status: z.string().default("draft"),
  items: z.array(poItemSchema).min(1),
});

export async function GET(req: NextRequest) {
  try {
    const { db } = await resolveTenant();
    if (!db) {
      return NextResponse.json({ success: false, error: "Tenant not found" }, { status: 404 });
    }

    const orders = await db.purchaseOrder.findMany({
      include: {
        supplier: true,
      },
      orderBy: { created_at: "desc" },
    });

    return NextResponse.json({ success: true, data: orders });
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
    const parsed = poSchema.parse(body);

    const total_amount = parsed.items.reduce((sum, item) => sum + (item.quantity * item.unit_price), 0);

    const order = await db.purchaseOrder.create({
      data: {
        number: parsed.number,
        supplier_id: parsed.supplier_id,
        date: new Date(parsed.date),
        total: total_amount,
        status: parsed.status,
        items: {
          create: parsed.items.map(item => ({
            product_id: item.product_id,
            qty_ordered: item.quantity,
            unit_cost: item.unit_price,
          }))
        }
      },
      include: {
        items: true,
        supplier: true,
      }
    });

    return NextResponse.json({ success: true, data: order }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
