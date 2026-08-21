import { auth } from "@/auth";
import { NextResponse } from "next/server";

const publicPaths = new Set(["/login", "/register"]);

export const proxy = auth((req) => {
  const { pathname } = req.nextUrl;
  const isLoggedIn = Boolean(req.auth);
  const isPublic = publicPaths.has(pathname);

  // This redirect is for UX (no flash of a private page). Server Actions and
  // pages still call auth() / requireSession() as the real check.
  if (!isLoggedIn && !isPublic) {
    return NextResponse.redirect(new URL("/login", req.nextUrl.origin));
  }

  if (isLoggedIn && isPublic) {
    return NextResponse.redirect(new URL("/", req.nextUrl.origin));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
