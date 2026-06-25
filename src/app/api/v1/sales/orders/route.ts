import { NextRequest, NextResponse } from "next/server";
import { resolveTenant } from "@/lib/tenant/resolver";
import { z } from "zod";

const orderItemSchema = z.object({
  product_id: z.string(),
  quantity: z.number().min(1),
  unit_price: z.number().min(0),
});

const orderSchema = z.object({
  number: z.string().min(2),
  customer_id: z.string(),
  date: z.string(),
  status: z.string().default("draft"),
  items: z.array(orderItemSchema).min(1),
});

export async function GET(req: NextRequest) {
  try {
    const { db } = await resolveTenant();
    if (!db) {
      return NextResponse.json({ success: false, error: "Tenant not found" }, { status: 404 });
    }

    const orders = await db.salesOrder.findMany({
      include: {
        customer: true,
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
    const parsed = orderSchema.parse(body);

    const total_amount = parsed.items.reduce((sum, item) => sum + (item.quantity * item.unit_price), 0);

    const order = await db.salesOrder.create({
      data: {
        number: parsed.number,
        customer_id: parsed.customer_id,
        date: new Date(parsed.date),
        total: total_amount,
        status: parsed.status,
        items: {
          create: parsed.items.map(item => ({
            product_id: item.product_id,
            qty: item.quantity,
            unit_price: item.unit_price,
            subtotal: item.quantity * item.unit_price
          }))
        }
      },
      include: {
        items: true,
        customer: true,
      }
    });

    return NextResponse.json({ success: true, data: order }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
