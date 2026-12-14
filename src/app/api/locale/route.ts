import { NextRequest, NextResponse } from "next/server";
import { defaultLocale, isLocale, LOCALE_COOKIE } from "@/i18n/config";
import { safeInternalPath, sameOrigin, securityHeaders } from "@/lib/security";

function redirectSameHost(request: NextRequest, pathWithSearch: string) {
  const url = request.nextUrl.clone();
  const [pathname, search = ""] = pathWithSearch.split("?");
  url.pathname = pathname || "/";
  url.search = search ? `?${search}` : "";
  url.hash = "";
  const host = request.headers.get("host");
  if (host) url.host = host;
  return NextResponse.redirect(url, 303);
}

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const localeRaw = String(formData.get("locale") ?? "");
  const locale = isLocale(localeRaw) ? localeRaw : defaultLocale;
  const referer = request.headers.get("referer") || "/login";
  let path = "/login";
  try {
    path = safeInternalPath(new URL(referer).pathname + new URL(referer).search, "/login");
  } catch {
    path = "/login";
  }

  if (!sameOrigin(request)) {
    return securityHeaders(redirectSameHost(request, path));
  }

  const response = redirectSameHost(request, path);
  response.cookies.set(LOCALE_COOKIE, locale, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
    httpOnly: false,
  });
  return securityHeaders(response);
}

export function GET() {
  return securityHeaders(new NextResponse("Method Not Allowed", { status: 405 }));
}
