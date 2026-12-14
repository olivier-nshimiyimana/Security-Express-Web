import { NextResponse } from "next/server";

/** Edge-safe — keep free of Node built-ins so middleware can import it. */
export function securityHeaders(response: NextResponse) {
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("Permissions-Policy", "camera=(self), microphone=(), geolocation=()");
  response.headers.set("X-DNS-Prefetch-Control", "off");

  // Dev / Turbopack client navigations need eval + websocket HMR.
  // Strict CSP here caused blank pages on phones after menu clicks (full refresh worked).
  const isDev = process.env.NODE_ENV !== "production";
  response.headers.set(
    "Content-Security-Policy",
    [
      "default-src 'self'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'none'",
      "object-src 'none'",
      "img-src 'self' data blob: https://*.public.blob.vercel-storage.com https://*.blob.vercel-storage.com",
      "media-src 'self' blob:",
      "font-src 'self' data:",
      "style-src 'self' 'unsafe-inline'",
      isDev
        ? "script-src 'self' 'unsafe-inline' 'unsafe-eval'"
        : "script-src 'self' 'unsafe-inline'",
      isDev ? "connect-src 'self' ws: wss: http: https:" : "connect-src 'self'",
    ].join("; ")
  );
  if (process.env.COOKIE_SECURE === "true") {
    response.headers.set(
      "Strict-Transport-Security",
      "max-age=63072000; includeSubDomains; preload"
    );
  }
  return response;
}
