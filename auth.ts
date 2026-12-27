import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { DEMO_EMAIL, isDemo, isDemoSignIn, newDemoVisitor } from "@/lib/demo";
import { verifyUser } from "@/lib/users";

const ALLOWED_EMAILS = (process.env.ALLOWED_EMAILS ?? "")
  .split(",")
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

/** Google sign-in is only offered once it has its keys. */
export const hasGoogle = Boolean(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET);

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    ...(hasGoogle ? [Google] : []),
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const email = String(credentials?.email ?? "").trim().toLowerCase();
        const password = String(credentials?.password ?? "");
        if (!email || !password) return null;

        const user = isDemoSignIn(email, password)
          ? newDemoVisitor()
          : await verifyUser(email, password);
        if (!user) return null;

        return {
          id: user.id,
          email: user.email,
          name: user.name ?? undefined,
        };
      },
    }),
  ],
  pages: {
    signIn: "/",
  },
  session: { strategy: "jwt" },
  callbacks: {
    async signIn({ user }) {
      if (ALLOWED_EMAILS.length === 0) return true;
      const email = user.email?.toLowerCase();
      if (!email) return false;
      // Every demo visitor counts as the one demo address that can be on the list.
      const listed = ALLOWED_EMAILS.includes(isDemo(email) ? DEMO_EMAIL : email);
      return listed ? true : "/?error=AccessDenied";
    },
    // The demo used to be one account shared by everyone. Whoever is still signed in
    // to it is signed out here, so they can open a demo of their own.
    jwt: ({ token }) => (token.email === DEMO_EMAIL ? null : token),
  },
});
