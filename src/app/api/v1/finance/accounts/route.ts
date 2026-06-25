import { NextResponse } from "next/server";
import { resolveTenant } from "@/lib/tenant/resolver";

export async function GET() {
  try {
    const { db } = await resolveTenant();
    const accounts = await db.account.findMany({
      orderBy: { code: "asc" },
    });
    return NextResponse.json({ success: true, data: accounts });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}

export async function POST(req: Request) {
  try {
    const { db } = await resolveTenant();
    const body = await req.json();
    const { code, name, type } = body;

    const account = await db.account.create({
      data: {
        code,
        name,
        type,
      },
    });

    return NextResponse.json({ success: true, data: account }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
