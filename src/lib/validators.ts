import { z } from "zod";
import { sanitizeText } from "@/lib/security";

const phoneRegex = /^\+?[0-9()\-\s]{6,20}$/;
const idRegex = /^[A-Za-z0-9][A-Za-z0-9._-]{1,63}$/;
const cuidLike = z.string().min(8).max(64).regex(/^[A-Za-z0-9_-]+$/);

function text(max: number, min = 0) {
  return z.preprocess(
    (value) => sanitizeText(String(value ?? ""), max),
    z.string().min(min).max(max)
  );
}

export const loginSchema = z.object({
  username: z.preprocess((value) => {
    let s = sanitizeText(String(value ?? "").toLowerCase(), 64);
    // Legacy email-style logins → local-part (e.g. admin@… → admin)
    if (s.includes("@")) s = s.split("@")[0] ?? s;
    return s;
  }, z.string().min(2).max(64).regex(/^[a-zA-Z0-9._-]+$/)),
  password: z.string().min(4).max(128),
});

export const stationSchema = z.object({
  name: text(120, 2),
  area: text(120, 1),
  primaryPhone: z.preprocess(
    (value) => sanitizeText(String(value ?? ""), 20),
    z.string().regex(phoneRegex, "Invalid phone")
  ),
  backupPhone: z.preprocess((value) => {
    const cleaned = sanitizeText(String(value ?? ""), 20);
    return cleaned;
  }, z.union([z.literal(""), z.string().regex(phoneRegex)])),
  notes: text(2000, 0),
  status: z.enum(["ACTIVE", "OFFLINE"]).optional().default("ACTIVE"),
});

export const deviceSchema = z.object({
  deviceId: z.preprocess(
    (value) => sanitizeText(String(value ?? ""), 64),
    z.string().regex(idRegex, "Invalid device ID")
  ),
  simNumber: z.preprocess(
    (value) => sanitizeText(String(value ?? ""), 20),
    z.string().regex(phoneRegex, "Invalid SIM number")
  ),
  ownerName: text(160, 0),
  landmark: text(240, 0),
  lat: z.coerce.number().min(-90).max(90).finite(),
  lon: z.coerce.number().min(-180).max(180).finite(),
  stationId: cuidLike,
  patrolPrimaryOverride: z.preprocess((value) => {
    if (value == null) return null;
    const cleaned = sanitizeText(String(value), 20);
    return cleaned === "" ? null : cleaned;
  }, z.union([z.string().regex(phoneRegex), z.null()]).optional()),
  patrolSecondaryOverride: z.preprocess((value) => {
    if (value == null) return null;
    const cleaned = sanitizeText(String(value), 20);
    return cleaned === "" ? null : cleaned;
  }, z.union([z.string().regex(phoneRegex), z.null()]).optional()),
});

export const workerSchema = z.object({
  username: z.preprocess(
    (value) => sanitizeText(String(value ?? "").toLowerCase(), 64),
    z
      .string()
      .min(3)
      .max(64)
      .regex(/^[a-zA-Z0-9._-]+$/, "Username: letters, numbers, . _ - only")
  ),
  name: text(120, 2),
  password: z.string().min(4).max(128).optional(),
  canRegisterDevices: z.coerce.boolean().optional().default(true),
  active: z.coerce.boolean().optional().default(true),
});

export const rerouteSchema = z.object({
  fromStationId: cuidLike,
  toStationId: cuidLike,
});
