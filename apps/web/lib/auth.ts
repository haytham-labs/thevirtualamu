import NextAuth, { type NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import LinkedIn from "next-auth/providers/linkedin";

/**
 * Auth.js (NextAuth v5).
 *
 * Two identity paths:
 *  1. OAuth (Google / LinkedIn) — enabled only when the provider credentials
 *     exist, so the app boots cleanly in local development.
 *  2. Demo credentials — passwordless preview identity. `authorize` refuses to
 *     issue a session unless AUTH_DEMO_MODE="true", so it is safe to keep the
 *     provider mounted in production.
 *
 * AMU-specific verification (hall, department, batch, ID document) is a separate
 * reviewable request handled by /api/verify — never a client-side boolean.
 */

const providers: NextAuthConfig["providers"] = [
  Credentials({
    id: "demo",
    name: "Demo Alig",
    credentials: {
      name: { label: "Name", type: "text" },
      email: { label: "Email", type: "email" },
    },
    authorize(credentials) {
      if (process.env.AUTH_DEMO_MODE !== "true") return null;
      const email =
        typeof credentials?.email === "string" && credentials.email.includes("@")
          ? credentials.email
          : "demo@virtual-amu.local";
      const name =
        typeof credentials?.name === "string" && credentials.name.trim().length > 0
          ? credentials.name.trim()
          : "Demo Alig";
      return { id: `demo-${email}`, name, email };
    },
  }),
];

if (process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET) {
  providers.push(
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
    }),
  );
}

if (process.env.AUTH_LINKEDIN_ID && process.env.AUTH_LINKEDIN_SECRET) {
  providers.push(
    LinkedIn({
      clientId: process.env.AUTH_LINKEDIN_ID,
      clientSecret: process.env.AUTH_LINKEDIN_SECRET,
    }),
  );
}

export const authConfig = {
  providers,
  secret: process.env.AUTH_SECRET,
  trustHost: true,
  session: { strategy: "jwt" },
  pages: { signIn: "/onboarding" },
  callbacks: {
    jwt({ token, user }) {
      if (user?.id) token.sub = user.id;
      return token;
    },
    session({ session, token }) {
      if (session.user && token.sub) {
        (session.user as { id?: string }).id = token.sub;
      }
      return session;
    },
  },
} satisfies NextAuthConfig;

export const { handlers, auth, signIn, signOut } = NextAuth(authConfig);

export const oauthEnabled = Boolean(
  (process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET) ||
    (process.env.AUTH_LINKEDIN_ID && process.env.AUTH_LINKEDIN_SECRET),
);
