import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import NextAuth, { type NextAuthRequest } from "next-auth";
import authConfig from "./auth.config";
import { routing, type AppLocale } from "./i18n/routing";
import { prisma } from "./lib/prisma";
import { publicNotFoundResponse } from "./lib/public-not-found-response";

const { auth } = NextAuth(authConfig);
const intlProxy = createMiddleware(routing);
const authProxy = auth((request: NextAuthRequest, _event: NextFetchEvent) => {
  void _event;
  const pathname = request.nextUrl.pathname;
  const isLoginPage = pathname === "/admin/login";

  if (isLoginPage && request.auth?.user) {
    return NextResponse.redirect(new URL("/admin", request.nextUrl));
  }

  if (!isLoginPage && !request.auth?.user) {
    return NextResponse.redirect(new URL("/admin/login", request.nextUrl));
  }

  return NextResponse.next();
});

export async function proxy(request: NextRequest, event: NextFetchEvent) {
  const pathname = request.nextUrl.pathname;

  if (pathname.startsWith("/admin")) {
    return authProxy(request, event);
  }

  const projectPath = pathname.match(/^\/(id|en)\/projects\/([^/]+)$/);
  if (projectPath) {
    const locale: AppLocale = projectPath[1] === "en" ? "en" : "id";
    const slug = projectPath[2];
    const project = await prisma.project.findFirst({
      where: { slug, isPublished: true },
      select: { id: true },
    });

    if (!project) {
      return publicNotFoundResponse(locale);
    }
  }

  return intlProxy(request);
}

export const config = {
  matcher: ["/admin/:path*", "/((?!api|_next|_vercel|.*\\..*).*)"],
};
