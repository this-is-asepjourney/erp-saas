import NextAuth, { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role?: string | null;
      tenant_id?: string | null;
      tenant_slug?: string | null;
    } & DefaultSession["user"];
  }

  interface User {
    id: string;
    role?: string | null;
    tenant_id?: string | null;
    tenant_slug?: string | null;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role?: string | null;
    tenant_id?: string | null;
    tenant_slug?: string | null;
  }
}
