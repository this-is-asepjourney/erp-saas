import { NextRequest, NextResponse } from "next/server";
import { PrismaClient as PlatformClient } from "@prisma/client-platform";
import bcrypt from "bcryptjs";
import { z } from "zod";

const platformDb = new PlatformClient();

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = registerSchema.parse(body);

    const existingUser = await platformDb.globalUser.findUnique({
      where: { email: parsed.email },
    });

    if (existingUser) {
      return NextResponse.json({ success: false, error: "Email already exists" }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(parsed.password, 10);

    const newUser = await platformDb.globalUser.create({
      data: {
        email: parsed.email,
        password: hashedPassword,
        role: "tenant_owner", // Initially, the user is a tenant_owner but has no tenant_id yet
      },
    });

    return NextResponse.json({ success: true, data: { id: newUser.id, email: newUser.email } }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
