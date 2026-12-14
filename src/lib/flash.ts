import { cookies } from "next/headers";

export const FLASH_COOKIE = "se_flash";

export type FlashType = "success" | "error" | "info";

export type FlashMessage = {
  type: FlashType;
  message: string;
};

export async function setFlash(type: FlashType, message: string) {
  const jar = await cookies();
  jar.set(FLASH_COOKIE, JSON.stringify({ type, message } satisfies FlashMessage), {
    path: "/",
    maxAge: 45,
    sameSite: "lax",
    httpOnly: true,
  });
}

/** Read flash without clearing — safe in Server Components. */
export async function peekFlash(): Promise<FlashMessage | null> {
  const jar = await cookies();
  const raw = jar.get(FLASH_COOKIE)?.value;
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as FlashMessage;
    if (!parsed?.message || !parsed?.type) return null;
    return parsed;
  } catch {
    return null;
  }
}
