import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { put } from "@vercel/blob";
import { detectImageKind } from "@/lib/security";

const MAX_GATE_PHOTO_BYTES = 5 * 1024 * 1024;

export function pickGatePhotoFile(formData: FormData) {
  const primary = formData.get("gatePhoto");
  const gallery = formData.get("gatePhotoGallery");
  if (primary instanceof File && primary.size > 0) return primary;
  if (gallery instanceof File && gallery.size > 0) return gallery;
  return null;
}

/**
 * Uploads to Vercel Blob when BLOB_READ_WRITE_TOKEN is set (production).
 * Falls back to local public/uploads for offline `npm run dev`.
 */
export async function saveGatePhoto(
  fileValue: FormDataEntryValue | File | null,
  deviceId: string
): Promise<string | null> {
  if (!(fileValue instanceof File) || fileValue.size === 0) return null;
  if (fileValue.size > MAX_GATE_PHOTO_BYTES) {
    throw new Error("Gate photo must be 5MB or smaller.");
  }

  const bytes = Buffer.from(await fileValue.arrayBuffer());
  const kind = detectImageKind(bytes);
  if (!kind) {
    throw new Error("Gate photo must be a valid JPG, PNG, or WEBP image.");
  }

  const safeExt = kind === "jpg" ? ".jpg" : kind === "png" ? ".png" : ".webp";
  const contentType =
    kind === "jpg" ? "image/jpeg" : kind === "png" ? "image/png" : "image/webp";
  const safeId = deviceId.replace(/[^A-Za-z0-9_-]/g, "_").slice(0, 64);
  const filename = `${safeId}-${Date.now()}${safeExt}`;

  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (token) {
    const blob = await put(`gates/${filename}`, bytes, {
      access: "public",
      contentType,
      token,
    });
    return blob.url;
  }

  const dir = path.resolve(process.cwd(), "public", "uploads", "gates");
  await mkdir(dir, { recursive: true });
  const fullPath = path.resolve(dir, filename);
  if (!fullPath.startsWith(dir + path.sep)) {
    throw new Error("Invalid upload path.");
  }
  await writeFile(fullPath, bytes);
  return `/uploads/gates/${filename}`;
}
