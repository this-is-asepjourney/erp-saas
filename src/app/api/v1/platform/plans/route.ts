import { NextResponse } from "next/server";
import { PrismaClient as PlatformClient } from "@prisma/client-platform";

const platformDb = new PlatformClient();

export async function GET() {
  try {
    const plans = await platformDb.plan.findMany({
      orderBy: { price: "asc" },
    });
    return NextResponse.json({ success: true, data: plans });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
