import { assertProductionSecrets } from "@/lib/security";

const DEV_AUTH_SECRET = "dev-security-express-change-me-in-production";
const DEV_OFFICER_KEY = "officer-dev-key-change-me";

export function getAuthSecret() {
  if (process.env.NODE_ENV === "production") {
    assertProductionSecrets();
  }
  return process.env.AUTH_SECRET || DEV_AUTH_SECRET;
}

export function getTtgoAdminPin() {
  const pin = process.env.TTGO_ADMIN_PIN || "9988";
  if (!/^\d{4,8}$/.test(pin)) {
    throw new Error("TTGO_ADMIN_PIN must be 4–8 digits.");
  }
  return pin;
}

export function getOfficerApiKey() {
  if (process.env.NODE_ENV === "production") {
    assertProductionSecrets();
  }
  return process.env.OFFICER_API_KEY || DEV_OFFICER_KEY;
}

/** Canonical public origin for absolute media URLs (officer app gate photos). */
export function getPublicAppUrl() {
  const explicit = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (explicit) return explicit.replace(/\/$/, "");
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return null;
}
