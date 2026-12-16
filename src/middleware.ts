import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";
import { securityHeaders } from "@/lib/security-headers";

const PUBLIC = ["/login", "/api/officer", "/api/auth/login", "/api/locale"];

function withSecurity(response: NextResponse) {
  return securityHeaders(response);
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Block obvious probe paths
  if (
    pathname.includes("..") ||
    pathname.includes("%2e%2e") ||
    pathname.toLowerCase().includes(".env") ||
    pathname.toLowerCase().includes("wp-admin") ||
    pathname.toLowerCase().includes("phpmyadmin")
  ) {
    return withSecurity(new NextResponse("Not Found", { status: 404 }));
  }

  if (
    PUBLIC.some((p) => pathname === p || pathname.startsWith(`${p}/`)) ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/uploads") ||
    pathname === "/favicon.ico" ||
    pathname === "/icon" ||
    pathname === "/apple-icon" ||
    pathname.startsWith("/icon?") ||
    pathname.startsWith("/apple-icon?")
  ) {
    return withSecurity(NextResponse.next());
  }

  const token = request.cookies.get("se_session")?.value;
  if (!token) {
    return withSecurity(NextResponse.redirect(new URL("/login", request.url)));
  }

  try {
    const secret = new TextEncoder().encode(
      process.env.AUTH_SECRET || "dev-security-express-change-me-in-production"
    );
    const { payload } = await jwtVerify(token, secret, {
      algorithms: ["HS256"],
    });
    const role = String(payload.role ?? "");

    if (pathname.startsWith("/worker")) {
      if (role !== "WORKER" && role !== "ADMIN") {
        return withSecurity(
          NextResponse.redirect(new URL("/login/worker", request.url))
        );
      }
      return withSecurity(NextResponse.next());
    }

    const adminOnlyPrefixes = [
      "/dashboard",
      "/stations",
      "/devices",
      "/workers",
      "/provisioning",
    ];
    if (adminOnlyPrefixes.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
      if (role === "WORKER") {
        return withSecurity(NextResponse.redirect(new URL("/worker", request.url)));
      }
      if (role !== "ADMIN") {
        return withSecurity(
          NextResponse.redirect(new URL("/login/admin", request.url))
        );
      }
    }

    return withSecurity(NextResponse.next());
  } catch {
    const response = NextResponse.redirect(new URL("/login", request.url));
    response.cookies.set("se_session", "", { path: "/", maxAge: 0 });
    response.cookies.set("se_admin_session", "", { path: "/", maxAge: 0 });
    return withSecurity(response);
  }
}

export const config = {
  // Skip static assets so middleware JWT work does not run on every image/font/css hit.
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|icon$|apple-icon$|uploads/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|map|woff2?)$).*)",
  ],
};
