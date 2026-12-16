import bcrypt from "bcrypt";
import Credentials from "next-auth/providers/credentials";
import NextAuth from "next-auth";
import { prisma } from "@/lib/prisma";
import { loginCredentialsSchema } from "@/lib/auth/login-schema";
import {
  clearLoginAttempts,
  createLoginAttemptId,
  isLoginBlocked,
  recordFailedLogin,
} from "@/lib/auth/login-rate-limit";
import authConfig from "@/auth.config";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Kata sandi", type: "password" },
      },
      async authorize(credentials, request) {
        const parsedCredentials = loginCredentialsSchema.safeParse(credentials);

        if (!parsedCredentials.success) {
          return null;
        }

        const { email, password } = parsedCredentials.data;
        const clientIp =
          request.headers.get("x-real-ip")?.trim() ||
          request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
          "unknown";
        const loginAttemptId = createLoginAttemptId(email, clientIp.slice(0, 128));

        if (await isLoginBlocked(loginAttemptId)) {
          return null;
        }

        const user = await prisma.user.findUnique({ where: { email } });
        const passwordMatches = user
          ? await bcrypt.compare(password, user.passwordHash)
          : false;

        if (!user || !passwordMatches) {
          await recordFailedLogin(loginAttemptId);
          return null;
        }

        await clearLoginAttempts(loginAttemptId);

        return {
          id: String(user.id),
          name: user.name,
          email: user.email,
        };
      },
    }),
  ],
  callbacks: {
    ...authConfig.callbacks,
    async jwt({ token, user }) {
      if (user) {
        token.sub = user.id;
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub;
      }

      return session;
    },
  },
});
