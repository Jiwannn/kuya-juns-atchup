import { NextAuthOptions, getServerSession } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import { compare } from "bcryptjs";
import sql from "@/lib/db/neon"; // CRITICAL: Must be Neon, not Vercel Postgres

export const OWNER_EMAILS = ["febiemosura983@gmail.com", "superadmin@gmail.com"];

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        // Neon returns an array, NOT an object with .rows
        const user = await sql`SELECT * FROM users WHERE email = ${credentials.email}`;
        if (user.length === 0 || !user[0].password) return null;

        const isValid = await compare(credentials.password, user[0].password);
        if (!isValid) return null;

        return {
          id: String(user[0].id),
          email: user[0].email,
          name: user[0].name,
          role: user[0].role || "customer",
        } as any;
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google") {
        const existing = await sql`SELECT id FROM users WHERE email = ${user.email}`;
        if (existing.length === 0) {
          await sql`INSERT INTO users (email, name, provider, role) VALUES (${user.email}, ${user.name}, 'google', 'customer')`;
        }
      }
      return true;
    },
    async jwt({ token, user, account }) {
      if (user) {
        token.role = (user as any).role;
        token.id = user.id;
      }
      // Update role on Google login
      if (account?.provider === "google" && token.email) {
        const db = await sql`SELECT id, role FROM users WHERE email = ${token.email as string}`;
        if (db[0]) { // No .rows here
          token.id = String(db[0].id);
          token.role = db[0].role;
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session?.user) {
        (session.user as any).id = token.id as string;
        (session.user as any).role = token.role;
      }
      return session;
    },
  },
  pages: { signIn: "/auth/signin" },
};

export async function getCurrentUser() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return null;

  const role = (session.user as any).role as string | undefined;
  const id = (session.user as any).id ? parseInt((session.user as any).id) : null;
  const isAdmin = role === "admin" || OWNER_EMAILS.includes(session.user.email);
  const isStaff = isAdmin || role === "staff";

  return {
    id: Number.isInteger(id) ? id : null,
    email: session.user.email,
    name: session.user.name || "",
    role,
    isAdmin,
    isStaff,
  };
}

export function dbErrorResponse(error: any) {
  const isBusiness =
    error?.code === "P0001" ||
    error?.code === "23514" ||
    error?.code === "23505";
  return {
    message: isBusiness ? error.message : "Database error",
    status: isBusiness ? 400 : 500,
  };
}