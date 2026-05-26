import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import { compare } from "bcryptjs";
import { sql } from "@vercel/postgres";

const handler = NextAuth({
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const user = await sql`
          SELECT * FROM users WHERE email = ${credentials.email}
        `;

        if (user.rows.length === 0) return null;

        const isValid = await compare(credentials.password, user.rows[0].password);

        if (!isValid) return null;

        return {
          id: String(user.rows[0].id),
          email: user.rows[0].email,
          name: user.rows[0].name,
          role: user.rows[0].role || 'customer',
        } as any;
      }
    })
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google") {
        const existingUser = await sql`
          SELECT * FROM users WHERE email = ${user.email}
        `;
        
        if (existingUser.rows.length === 0) {
          await sql`
            INSERT INTO users (email, name, provider, role)
            VALUES (${user.email}, ${user.name}, 'google', 'customer')
          `;
        }
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as any).role;
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session?.user) {
        session.user.id = token.id as string;
        (session.user as any).role = token.role;
      }
      return session;
    },
  },
  pages: {
    signIn: "/auth/signin",
  },
});

export { handler as GET, handler as POST };