"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import {
  createSession,
  destroySession,
  homeForRole,
  requireAdmin,
  requireWorkerRegistrar,
  verifyLogin,
} from "@/lib/auth";
import { deviceWithStationCfg } from "@/lib/cfg-sms";
import { prisma } from "@/lib/db";
import { setFlash } from "@/lib/flash";
import { pickGatePhotoFile, saveGatePhoto } from "@/lib/gate-photo";
import { getDictionary } from "@/i18n/get-dictionary";
import { rateLimit, sleep } from "@/lib/security";
import {
  deviceSchema,
  loginSchema,
  rerouteSchema,
  stationSchema,
  workerSchema,
} from "@/lib/validators";

type StationStatus = "ACTIVE" | "OFFLINE";

function formString(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function formBool(formData: FormData, key: string, fallback = false) {
  const value = formData.get(key);
  if (value == null) return fallback;
  return value === "on" || value === "true" || value === "1";
}

function fail(message: string): never {
  throw new Error(message);
}

function parseDevice(formData: FormData) {
  return deviceSchema.safeParse({
    deviceId: formString(formData, "deviceId"),
    simNumber: formString(formData, "simNumber"),
    ownerName: formString(formData, "ownerName"),
    landmark: formString(formData, "landmark"),
    lat: formString(formData, "lat"),
    lon: formString(formData, "lon"),
    stationId: formString(formData, "stationId"),
    patrolPrimaryOverride: formString(formData, "patrolPrimaryOverride") || null,
    patrolSecondaryOverride: formString(formData, "patrolSecondaryOverride") || null,
  });
}

export async function logoutAction() {
  await destroySession();
  redirect("/login");
}

export async function loginAction(formData: FormData) {
  const portal = String(formData.get("portal") ?? "").trim().toLowerCase();
  const loginPath = portal === "worker" ? "/login/worker" : "/login/admin";

  const h = await headers();
  const ip =
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    h.get("x-real-ip") ||
    "local";

  const limited = rateLimit(`login:${ip}`, 10, 15 * 60 * 1000);
  if (!limited.ok) {
    redirect(`${loginPath}?error=1`);
  }

  const parsed = loginSchema.safeParse({
    username: String(formData.get("username") ?? ""),
    password: String(formData.get("password") ?? ""),
  });
  if (!parsed.success) {
    await sleep(300);
    redirect(`${loginPath}?error=1`);
  }

  const userLimited = rateLimit(
    `login-user:${parsed.data.username}`,
    8,
    15 * 60 * 1000
  );
  if (!userLimited.ok) {
    await sleep(500);
    redirect(`${loginPath}?error=1`);
  }

  let user: Awaited<ReturnType<typeof verifyLogin>> = null;
  try {
    user = await verifyLogin(parsed.data.username, parsed.data.password);
  } catch {
    // DB / infra failures must not dump a stack to the browser in production.
    await sleep(400);
    redirect(`${loginPath}?error=1`);
  }
  if (!user) {
    await sleep(400);
    redirect(`${loginPath}?error=1`);
  }
  if (portal === "admin" && user.role !== "ADMIN") {
    await sleep(400);
    redirect(`${loginPath}?error=1`);
  }
  if (portal === "worker" && user.role !== "WORKER") {
    await sleep(400);
    redirect(`${loginPath}?error=1`);
  }

  try {
    await createSession(user);
  } catch {
    await sleep(400);
    redirect(`${loginPath}?error=1`);
  }
  redirect(homeForRole(user.role));
}

export async function createStationAction(formData: FormData) {
  await requireAdmin();
  const parsed = stationSchema.safeParse({
    name: formString(formData, "name"),
    area: formString(formData, "area"),
    primaryPhone: formString(formData, "primaryPhone"),
    backupPhone: formString(formData, "backupPhone"),
    notes: formString(formData, "notes"),
    status: formString(formData, "status") || "ACTIVE",
  });
  if (!parsed.success) fail(parsed.error.issues[0]?.message ?? "Invalid station.");
  await prisma.station.create({ data: parsed.data });
  const { dict } = await getDictionary();
  await setFlash("success", dict.toast.stationCreated);
  revalidatePath("/stations");
  revalidatePath("/dashboard");
  redirect("/stations");
}

export async function updateStationAction(formData: FormData) {
  await requireAdmin();
  const id = formString(formData, "id");
  const parsed = stationSchema.safeParse({
    name: formString(formData, "name"),
    area: formString(formData, "area"),
    primaryPhone: formString(formData, "primaryPhone"),
    backupPhone: formString(formData, "backupPhone"),
    notes: formString(formData, "notes"),
    status: formString(formData, "status") || "ACTIVE",
  });
  if (!id || !parsed.success) fail("Invalid station update.");
  await prisma.station.update({ where: { id }, data: parsed.data });
  const { dict } = await getDictionary();
  await setFlash("success", dict.toast.stationUpdated);
  revalidatePath("/stations");
  revalidatePath(`/stations/${id}`);
  revalidatePath("/dashboard");
  redirect(`/stations/${id}`);
}

export async function setStationStatusAction(formData: FormData) {
  await requireAdmin();
  const id = formString(formData, "id");
  const status = formString(formData, "status") as StationStatus;
  if (!id || (status !== "ACTIVE" && status !== "OFFLINE")) fail("Invalid status.");
  await prisma.station.update({ where: { id }, data: { status } });
  const { dict } = await getDictionary();
  await setFlash("success", dict.toast.stationStatus);
  revalidatePath("/stations");
  revalidatePath(`/stations/${id}`);
  revalidatePath("/dashboard");
}

export async function deleteStationAction(formData: FormData) {
  await requireAdmin();
  const id = formString(formData, "id");
  const count = await prisma.device.count({ where: { stationId: id } });
  if (count > 0) fail("Move or delete devices before removing this station.");
  await prisma.station.delete({ where: { id } });
  const { dict } = await getDictionary();
  await setFlash("success", dict.toast.stationDeleted);
  revalidatePath("/stations");
  revalidatePath("/dashboard");
  redirect("/stations");
}

export async function createWorkerAction(formData: FormData) {
  await requireAdmin();
  const parsed = workerSchema.safeParse({
    username: formString(formData, "username").toLowerCase(),
    name: formString(formData, "name"),
    password: formString(formData, "password"),
    canRegisterDevices: formBool(formData, "canRegisterDevices", false),
    active: formBool(formData, "active", false),
  });
  if (!parsed.success) fail(parsed.error.issues[0]?.message ?? "Invalid worker.");
  if (!parsed.data.password) fail("Password is required for new workers.");

  await prisma.user.create({
    data: {
      username: parsed.data.username,
      name: parsed.data.name,
      role: "WORKER",
      canRegisterDevices: parsed.data.canRegisterDevices,
      active: parsed.data.active,
      passwordHash: await bcrypt.hash(parsed.data.password, 10),
    },
  });

  const { dict } = await getDictionary();
  await setFlash("success", dict.toast.workerCreated);
  revalidatePath("/workers");
  redirect("/workers");
}

export async function updateWorkerAction(formData: FormData) {
  await requireAdmin();
  const id = formString(formData, "id");
  const parsed = workerSchema.safeParse({
    username: formString(formData, "username").toLowerCase(),
    name: formString(formData, "name"),
    password: formString(formData, "password") || undefined,
    canRegisterDevices: formBool(formData, "canRegisterDevices", false),
    active: formBool(formData, "active", false),
  });
  if (!id || !parsed.success) fail("Invalid worker update.");

  const existing = await prisma.user.findUnique({ where: { id } });
  if (!existing || existing.role !== "WORKER") fail("Worker not found.");

  await prisma.user.update({
    where: { id },
    data: {
      username: parsed.data.username,
      name: parsed.data.name,
      canRegisterDevices: parsed.data.canRegisterDevices,
      active: parsed.data.active,
      ...(parsed.data.password
        ? { passwordHash: await bcrypt.hash(parsed.data.password, 10) }
        : {}),
    },
  });

  const { dict } = await getDictionary();
  await setFlash("success", dict.toast.workerUpdated);
  revalidatePath("/workers");
  revalidatePath(`/workers/${id}`);
  redirect(`/workers/${id}`);
}

export async function deleteWorkerAction(formData: FormData) {
  await requireAdmin();
  const id = formString(formData, "id");
  const existing = await prisma.user.findUnique({ where: { id } });
  if (!existing || existing.role !== "WORKER") fail("Worker not found.");
  await prisma.user.delete({ where: { id } });
  const { dict } = await getDictionary();
  await setFlash("success", dict.toast.workerDeleted);
  revalidatePath("/workers");
  redirect("/workers");
}

export async function createDeviceAction(formData: FormData) {
  const session = await requireWorkerRegistrar();
  const parsed = parseDevice(formData);
  if (!parsed.success) fail(parsed.error.issues[0]?.message ?? "Invalid device.");

  const gatePhotoPath = await saveGatePhoto(pickGatePhotoFile(formData), parsed.data.deviceId);
  const isAdmin = session.role === "ADMIN";

  const device = await prisma.device.create({
    data: {
      ...parsed.data,
      patrolPrimaryOverride: parsed.data.patrolPrimaryOverride || null,
      patrolSecondaryOverride: parsed.data.patrolSecondaryOverride || null,
      gatePhotoPath,
      createdById: session.id,
      updatedById: session.id,
      reviewStatus: isAdmin ? "APPROVED" : "PENDING",
      confirmedById: isAdmin ? session.id : null,
      confirmedAt: isAdmin ? new Date() : null,
      reviewNote: isAdmin ? "Registered by admin" : "",
    },
  });

  const { dict } = await getDictionary();
  await setFlash(
    "success",
    isAdmin ? dict.toast.deviceCreated : dict.toast.devicePending
  );
  revalidatePath("/devices");
  revalidatePath("/worker");
  revalidatePath("/dashboard");
  redirect(isAdmin ? `/devices/${device.id}` : `/worker/devices/${device.id}`);
}

export async function updateDeviceAction(formData: FormData) {
  const session = await requireWorkerRegistrar();
  const id = formString(formData, "id");
  const parsed = parseDevice(formData);
  if (!id || !parsed.success) fail("Invalid device update.");

  const existing = await prisma.device.findUnique({ where: { id } });
  if (!existing) fail("Device not found.");

  const isAdmin = session.role === "ADMIN";
  const uploaded = await saveGatePhoto(pickGatePhotoFile(formData), parsed.data.deviceId);

  await prisma.device.update({
    where: { id },
    data: {
      ...parsed.data,
      patrolPrimaryOverride: parsed.data.patrolPrimaryOverride || null,
      patrolSecondaryOverride: parsed.data.patrolSecondaryOverride || null,
      gatePhotoPath: uploaded ?? existing.gatePhotoPath,
      updatedById: session.id,
      configVersion: { increment: 1 },
      ...(isAdmin
        ? {}
        : {
            reviewStatus: "PENDING",
            confirmedAt: null,
            confirmedById: null,
            reviewNote: "Awaiting admin confirmation after edit",
          }),
    },
  });

  const { dict } = await getDictionary();
  await setFlash(
    "success",
    isAdmin ? dict.toast.deviceUpdated : dict.toast.devicePending
  );
  revalidatePath("/devices");
  revalidatePath(`/devices/${id}`);
  revalidatePath("/worker");
  revalidatePath(`/worker/devices/${id}`);
  revalidatePath("/dashboard");
  redirect(isAdmin ? `/devices/${id}` : `/worker/devices/${id}`);
}

export async function deleteDeviceAction(formData: FormData) {
  await requireAdmin();
  const id = formString(formData, "id");
  await prisma.device.delete({ where: { id } });
  const { dict } = await getDictionary();
  await setFlash("success", dict.toast.deviceDeleted);
  revalidatePath("/devices");
  revalidatePath("/worker");
  revalidatePath("/dashboard");
  redirect("/devices");
}

export async function confirmDeviceAction(formData: FormData) {
  const session = await requireAdmin();
  const id = formString(formData, "id");
  const decision = formString(formData, "decision");
  const note = formString(formData, "note");
  if (!id || (decision !== "APPROVED" && decision !== "REJECTED")) {
    fail("Invalid confirmation.");
  }

  const existing = await prisma.device.findUnique({ where: { id } });
  if (!existing) fail("Device not found.");
  if (existing.reviewStatus !== "PENDING") {
    fail("Only pending devices can be confirmed or rejected.");
  }

  await prisma.device.update({
    where: { id },
    data: {
      reviewStatus: decision,
      reviewNote: note || (decision === "APPROVED" ? "Confirmed by admin" : "Rejected by admin"),
      confirmedById: session.id,
      confirmedAt: new Date(),
    },
  });

  const { dict } = await getDictionary();
  await setFlash(
    "success",
    decision === "APPROVED" ? dict.toast.deviceApproved : dict.toast.deviceRejected
  );
  revalidatePath("/devices");
  revalidatePath(`/devices/${id}`);
  revalidatePath("/dashboard");
  revalidatePath("/worker");
  redirect(`/devices/${id}`);
}

export async function markProvisionedAction(formData: FormData) {
  const session = await requireAdmin();
  const id = formString(formData, "id");
  const note = formString(formData, "note") || "Admin opened SMS app / copied CFG";
  const device = await prisma.device.findUnique({
    where: { id },
    include: { station: true },
  });
  if (!device) fail("Device not found.");
  if (device.reviewStatus !== "APPROVED") {
    fail("Only approved devices can be provisioned.");
  }

  const { payload } = deviceWithStationCfg(device);
  await prisma.$transaction([
    prisma.device.update({
      where: { id },
      data: { lastProvisionedAt: new Date() },
    }),
    prisma.provisioningLog.create({
      data: {
        deviceId: id,
        userId: session.id,
        payload,
        method: "MANUAL_SMS",
        note,
      },
    }),
  ]);

  const { dict } = await getDictionary();
  await setFlash("success", dict.toast.provisioned);
  revalidatePath(`/devices/${id}`);
  revalidatePath("/provisioning");
  revalidatePath("/dashboard");
}

export async function rerouteStationAction(formData: FormData) {
  await requireAdmin();
  const parsed = rerouteSchema.safeParse({
    fromStationId: formString(formData, "fromStationId"),
    toStationId: formString(formData, "toStationId"),
  });
  if (!parsed.success) fail("Select a valid target station.");
  if (parsed.data.fromStationId === parsed.data.toStationId) {
    fail("Choose a different target station.");
  }

  const target = await prisma.station.findUnique({
    where: { id: parsed.data.toStationId },
  });
  if (!target || target.status !== "ACTIVE") fail("Target station must be ACTIVE.");

  const devices = await prisma.device.findMany({
    where: { stationId: parsed.data.fromStationId },
  });

  await prisma.$transaction([
    prisma.device.updateMany({
      where: { stationId: parsed.data.fromStationId },
      data: {
        stationId: parsed.data.toStationId,
        patrolPrimaryOverride: null,
        patrolSecondaryOverride: null,
        configVersion: { increment: 1 },
      },
    }),
    prisma.station.update({
      where: { id: parsed.data.fromStationId },
      data: { status: "OFFLINE" },
    }),
  ]);

  const { dict } = await getDictionary();
  await setFlash("success", dict.toast.rerouted);
  revalidatePath("/stations");
  revalidatePath(`/stations/${parsed.data.fromStationId}`);
  revalidatePath(`/stations/${parsed.data.toStationId}`);
  revalidatePath("/devices");
  revalidatePath("/dashboard");
  const ids = devices.map((d) => d.id).join(",");
  redirect(
    `/stations/${parsed.data.fromStationId}/reroute?to=${parsed.data.toStationId}&count=${devices.length}&ids=${encodeURIComponent(ids)}`
  );
}

