import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { PrismaClient as PlatformClient } from "@prisma/client-platform";

const platformDb = new PlatformClient();

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const user = await platformDb.globalUser.findUnique({
          where: { email: credentials.email },
          include: { tenant: true },
        });

        if (!user) {
          return null;
        }

        const isPasswordValid = await bcrypt.compare(credentials.password, user.password);

        if (!isPasswordValid) {
          return null;
        }

        return {
          id: user.id,
          email: user.email,
          role: user.role,
          tenant_id: user.tenant_id,
          tenant_slug: user.tenant?.slug,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.tenant_id = user.tenant_id;
        token.tenant_slug = user.tenant_slug;
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        // ALWAYS fetch the freshest user data from the DB to be hyper-responsive!
        const dbUser = await platformDb.globalUser.findUnique({
          where: { id: token.id as string },
          include: { tenant: true },
        });

        if (dbUser) {
           session.user.id = dbUser.id;
           session.user.role = dbUser.role;
           session.user.tenant_id = dbUser.tenant_id;
           session.user.tenant_slug = dbUser.tenant?.slug || null;
        } else {
           session.user.id = token.id as string;
           session.user.role = token.role as string;
           session.user.tenant_id = token.tenant_id as string | null;
           session.user.tenant_slug = token.tenant_slug as string | null;
        }
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  secret: process.env.NEXTAUTH_SECRET || "fallback_secret_for_development_only",
};
