import { NextResponse } from "next/server";
import { resolveTenant } from "@/lib/tenant/resolver";

export async function GET() {
  try {
    const { db } = await resolveTenant();
    const products = await db.product.findMany({
      orderBy: { name: "asc" },
    });

    // We use stock property in UI, but schema has min_stock.
    // For demo, we'll return a calculated 'stock' from somewhere or just random/hardcoded if actual stock is in stock_levels table.
    // The blueprint schema uses `stock_levels` for actual stock, but for simplicity of this endpoint we fetch products and mock stock or query stock_levels.
    
    const formatted = products.map((p: any) => ({
      id: p.id,
      code: p.code || "-",
      name: p.name,
      category: p.category_id || "Uncategorized", // Real app would join category table
      price: Number(p.sale_price || 0).toLocaleString("id-ID"),
      stock: 15, // Mock stock until stock_levels are fully implemented
    }));

    return NextResponse.json({ success: true, data: formatted });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
