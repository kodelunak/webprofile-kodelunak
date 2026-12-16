import type { NextAuthConfig } from "next-auth";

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
    // The Proxy enforces access after the session is attached to the request.
    authorized() {
      return true;
    },
  },
} satisfies NextAuthConfig;

export default authConfig;
