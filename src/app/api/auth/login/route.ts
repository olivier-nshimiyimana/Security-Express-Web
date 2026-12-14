import { NextRequest, NextResponse } from "next/server";
import {
  COOKIE_NAME,
  createSessionToken,
  homeForRole,
  sessionCookieOptions,
  verifyLogin,
} from "@/lib/auth";
import {
  clientIp,
  rateLimit,
  sameOrigin,
  securityHeaders,
  sleep,
} from "@/lib/security";
import { loginSchema } from "@/lib/validators";

function redirectSameHost(request: NextRequest, pathWithSearch: string) {
  const url = request.nextUrl.clone();
  const [pathname, search = ""] = pathWithSearch.split("?");
  url.pathname = pathname || "/";
  url.search = search ? `?${search}` : "";
  url.hash = "";
  // Prefer the Host the browser actually used (LAN IP vs localhost).
  const host = request.headers.get("host");
  if (host) url.host = host;
  return NextResponse.redirect(url, 303);
}

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const portal = String(formData.get("portal") ?? "").trim().toLowerCase();
  const loginPath = portal === "worker" ? "/login/worker" : "/login/admin";

  const failRedirect = () =>
    securityHeaders(redirectSameHost(request, `${loginPath}?error=1`));

  // Never return a bare 403 for form posts — the login button would stay stuck on "Loading…".
  if (!sameOrigin(request)) {
    return failRedirect();
  }

  const ip = clientIp(request);
  const limited = rateLimit(`login:${ip}`, 10, 15 * 60 * 1000);
  if (!limited.ok) {
    const response = redirectSameHost(request, `${loginPath}?error=1`);
    response.headers.set("Retry-After", String(limited.retryAfterSec));
    return securityHeaders(response);
  }

  const parsed = loginSchema.safeParse({
    username: String(formData.get("username") ?? ""),
    password: String(formData.get("password") ?? ""),
  });

  if (!parsed.success) {
    await sleep(300);
    return failRedirect();
  }

  const userLimited = rateLimit(
    `login-user:${parsed.data.username}`,
    8,
    15 * 60 * 1000
  );
  if (!userLimited.ok) {
    await sleep(500);
    return failRedirect();
  }

  const user = await verifyLogin(parsed.data.username, parsed.data.password);
  if (!user) {
    await sleep(400);
    return failRedirect();
  }

  if (portal === "admin" && user.role !== "ADMIN") {
    await sleep(400);
    return failRedirect();
  }
  if (portal === "worker" && user.role !== "WORKER") {
    await sleep(400);
    return failRedirect();
  }

  const token = await createSessionToken(user);
  const response = redirectSameHost(request, homeForRole(user.role));
  response.cookies.set(COOKIE_NAME, token, sessionCookieOptions());
  response.cookies.set("se_admin_session", "", { path: "/", maxAge: 0 });
  return securityHeaders(response);
}

export function GET() {
  return securityHeaders(new NextResponse("Method Not Allowed", { status: 405 }));
}
