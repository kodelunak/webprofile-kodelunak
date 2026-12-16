import type { NextAuthConfig } from "next-auth";
import { NextResponse } from "next/server";

const authConfig = {
  providers: [],
  pages: {
    signIn: "/admin/login",
  },
  session: {
    strategy: "jwt",
    maxAge: 8 * 60 * 60,
  },
  cookies: {
    sessionToken: { name: "kodelunak.authjs.session-token" },
    callbackUrl: { name: "kodelunak.authjs.callback-url" },
    csrfToken: { name: "kodelunak.authjs.csrf-token" },
    pkceCodeVerifier: { name: "kodelunak.authjs.pkce.code_verifier" },
    state: { name: "kodelunak.authjs.state" },
    nonce: { name: "kodelunak.authjs.nonce" },
    webauthnChallenge: { name: "kodelunak.authjs.challenge" },
  },
  callbacks: {
    authorized({ auth, request }) {
      const isLoginPage = request.nextUrl.pathname === "/admin/login";

      if (isLoginPage && auth?.user) {
        return NextResponse.redirect(new URL("/admin", request.url));
      }

      return isLoginPage || Boolean(auth?.user);
    },
  },
} satisfies NextAuthConfig;

export default authConfig;
