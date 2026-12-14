import { cache } from "react";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { getAuthSecret } from "@/lib/env";

export const COOKIE_NAME = "se_session";

export type UserRole = "ADMIN" | "WORKER";

export type SessionUser = {
  id: string;
  username: string;
  name: string;
  role: UserRole;
  canRegisterDevices: boolean;
};

function secretKey() {
  return new TextEncoder().encode(getAuthSecret());
}

export function sessionCookieOptions() {
  const secure = process.env.COOKIE_SECURE === "true";
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure,
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  };
}

export async function createSessionToken(user: SessionUser) {
  return new SignJWT({
    sub: user.id,
    username: user.username,
    name: user.name,
    role: user.role,
    canRegisterDevices: user.canRegisterDevices,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secretKey());
}

export async function createSession(user: SessionUser) {
  const token = await createSessionToken(user);
  const jar = await cookies();
  jar.set(COOKIE_NAME, token, sessionCookieOptions());
}

export async function destroySession() {
  const jar = await cookies();
  jar.set(COOKIE_NAME, "", { ...sessionCookieOptions(), maxAge: 0 });
}

export const getSession = cache(async (): Promise<SessionUser | null> => {
  const jar = await cookies();
  const token = jar.get(COOKIE_NAME)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey(), {
      algorithms: ["HS256"],
    });
    const id = String(payload.sub ?? "");
    const username = String(payload.username ?? "");
    const name = String(payload.name ?? "");
    const role = String(payload.role ?? "") as UserRole;
    const canRegisterDevices = Boolean(payload.canRegisterDevices);
    if (!id || !username || (role !== "ADMIN" && role !== "WORKER")) return null;
    return { id, username, name, role, canRegisterDevices };
  } catch {
    return null;
  }
});

export async function requireSession() {
  const session = await getSession();
  if (!session) throw new Error("UNAUTHORIZED");
  return session;
}

export async function requireAdmin() {
  const session = await requireSession();
  if (session.role !== "ADMIN") throw new Error("FORBIDDEN");
  return session;
}

export async function requireWorkerRegistrar() {
  const session = await requireSession();
  if (session.role === "ADMIN") return session;
  if (session.role !== "WORKER" || !session.canRegisterDevices) {
    throw new Error("FORBIDDEN");
  }
  return session;
}

export function homeForRole(role: UserRole) {
  return role === "ADMIN" ? "/dashboard" : "/worker";
}

// Valid bcrypt hash used only to keep login timing similar when user is missing.
const DUMMY_HASH =
  "$2b$10$mAqN9CoXVc939PNyb3UNkuC99Vko0vSb5vZlIYdmw8EtsoVfj0GFq";

export async function verifyLogin(username: string, password: string) {
  const user = await prisma.user.findUnique({ where: { username } });
  if (!user || !user.active) {
    await bcrypt.compare(password, DUMMY_HASH);
    return null;
  }
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return null;
  return {
    id: user.id,
    username: user.username,
    name: user.name,
    role: user.role as UserRole,
    canRegisterDevices: user.canRegisterDevices,
  } satisfies SessionUser;
}
