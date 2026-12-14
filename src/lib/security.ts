import { createHash, timingSafeEqual } from "crypto";
import { NextRequest } from "next/server";

export { securityHeaders } from "@/lib/security-headers";

const DEV_AUTH_SECRET = "dev-security-express-change-me-in-production";
const DEV_OFFICER_KEY = "officer-dev-key-change-me";

type RateBucket = { count: number; resetAt: number };
const rateBuckets = new Map<string, RateBucket>();

export function assertProductionSecrets() {
  if (process.env.NODE_ENV !== "production") return;
  const secret = process.env.AUTH_SECRET || "";
  const officer = process.env.OFFICER_API_KEY || "";
  if (!secret || secret === DEV_AUTH_SECRET || secret.length < 32) {
    throw new Error(
      "AUTH_SECRET must be set to a strong unique value (32+ chars) in production."
    );
  }
  if (!officer || officer === DEV_OFFICER_KEY || officer.length < 24) {
    throw new Error(
      "OFFICER_API_KEY must be set to a strong unique value (24+ chars) in production."
    );
  }
}

export function clientIp(request: NextRequest) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return request.headers.get("x-real-ip") || "unknown";
}

/** Simple in-memory rate limiter (per process). Good for single-node MVP. */
export function rateLimit(
  key: string,
  limit: number,
  windowMs: number
): { ok: boolean; retryAfterSec: number } {
  const now = Date.now();
  const bucket = rateBuckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, retryAfterSec: 0 };
  }
  if (bucket.count >= limit) {
    return {
      ok: false,
      retryAfterSec: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)),
    };
  }
  bucket.count += 1;
  return { ok: true, retryAfterSec: 0 };
}

export function safeEqualString(a: string, b: string) {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

function hostMatches(requestHost: string, candidateHost: string) {
  const a = requestHost.toLowerCase();
  const b = candidateHost.toLowerCase();
  if (a === b) return true;
  // Treat localhost / 127.0.0.1 as equivalent (common in local dev).
  const norm = (h: string) => {
    const [name, port] = h.split(":");
    const n =
      name === "127.0.0.1" || name === "::1" || name === "[::1]"
        ? "localhost"
        : name;
    return port ? `${n}:${port}` : n;
  };
  return norm(a) === norm(b);
}

export function sameOrigin(request: NextRequest) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!host) return false;
  if (origin) {
    try {
      return hostMatches(host, new URL(origin).host);
    } catch {
      return false;
    }
  }
  const referer = request.headers.get("referer");
  if (!referer) return true; // same-site navigations sometimes omit Origin
  try {
    return hostMatches(host, new URL(referer).host);
  } catch {
    return false;
  }
}

export function safeInternalPath(candidate: string, fallback = "/login") {
  if (!candidate.startsWith("/") || candidate.startsWith("//") || candidate.includes("\\")) {
    return fallback;
  }
  try {
    const url = new URL(candidate, "http://local.invalid");
    if (url.hostname !== "local.invalid") return fallback;
    return `${url.pathname}${url.search}`;
  } catch {
    return fallback;
  }
}

export function sanitizeText(value: string, max = 500) {
  return value.replace(/\0/g, "").replace(/[\u0001-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim().slice(0, max);
}

export function detectImageKind(bytes: Buffer): "jpg" | "png" | "webp" | null {
  if (bytes.length < 12) return null;
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpg";
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return "png";
  }
  if (
    bytes.toString("ascii", 0, 4) === "RIFF" &&
    bytes.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "webp";
  }
  return null;
}

export async function sleep(ms: number) {
  await new Promise((resolve) => setTimeout(resolve, ms));
}
