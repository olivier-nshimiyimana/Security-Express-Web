"use server";

import { cookies } from "next/headers";
import { FLASH_COOKIE } from "@/lib/flash";

/** Cookie writes are only allowed in Server Actions / Route Handlers. */
export async function clearFlash() {
  const jar = await cookies();
  jar.set(FLASH_COOKIE, "", { path: "/", maxAge: 0 });
}
