import type { NextAuthConfig } from "next-auth";

const PUBLIC_PATHS = ["/", "/login", "/register"];

// Edge-safe config: no Prisma/bcrypt here (both need the Node.js runtime),
// so this can be shared with middleware, which runs on the Edge runtime.
// The Credentials provider (which does need the database) is added on top
// of this config in `auth.ts`, used only by route handlers/Server Actions.
export const authConfig = {
  pages: {
    signIn: "/login",
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isPublic =
        PUBLIC_PATHS.includes(nextUrl.pathname) ||
        nextUrl.pathname.startsWith("/invite/");
      if (isPublic) return true;
      return isLoggedIn;
    },
    jwt({ token, user }) {
      if (user) {
        token.userId = user.id as string;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.userId as string;
      }
      return session;
    },
  },
  providers: [],
} satisfies NextAuthConfig;
