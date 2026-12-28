import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/lib/auth/server";

const authMiddleware = auth.middleware({ loginUrl: "/auth/sign-in" });

const PROTECTED_PREFIXES = ["/lists", "/analytics"];

function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

export default function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  if (searchParams.has("neon_auth_session_verifier") || isProtectedPath(pathname)) {
    return authMiddleware(request);
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api/auth|api/version|_next/static|_next/image|icons/|favicon\\.ico|sw\\.js|manifest\\.webmanifest|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
