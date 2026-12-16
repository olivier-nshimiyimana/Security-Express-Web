import { NextRequest, NextResponse } from "next/server";
import { effectivePatrol } from "@/lib/cfg-sms";
import { prisma } from "@/lib/db";
import { getOfficerApiKey, getPublicAppUrl } from "@/lib/env";
import { normalizePhone, phonesMatch } from "@/lib/phone-match";
import {
  clientIp,
  rateLimit,
  safeEqualString,
  securityHeaders,
} from "@/lib/security";

function absoluteMediaUrl(pathOrUrl: string | null | undefined, request: NextRequest) {
  if (!pathOrUrl) return null;
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const base =
    getPublicAppUrl() ||
    request.nextUrl.origin ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : null);
  if (!base) return pathOrUrl;
  try {
    return new URL(pathOrUrl, base).toString();
  } catch {
    return pathOrUrl;
  }
}

/**
 * Officer homes are scoped by patrol phone:
 * homes whose effective P1/P2 matches this officer number
 * (station primary/backup, or per-home overrides).
 * When a home is rerouted to another station, the new station phone picks it up on sync.
 */
export async function GET(request: NextRequest) {
  const ip = clientIp(request);
  const limited = rateLimit(`officer:${ip}`, 60, 60 * 1000);
  if (!limited.ok) {
    const response = NextResponse.json(
      { error: "Too many requests" },
      { status: 429 }
    );
    response.headers.set("Retry-After", String(limited.retryAfterSec));
    return securityHeaders(response);
  }

  const key = request.headers.get("x-officer-api-key") || "";
  const expected = getOfficerApiKey();
  if (!key || !safeEqualString(key, expected)) {
    return securityHeaders(
      NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    );
  }

  const patrolPhone = (request.nextUrl.searchParams.get("phone") || "").trim();
  if (!patrolPhone || !normalizePhone(patrolPhone)) {
    return securityHeaders(
      NextResponse.json(
        {
          error:
            "Missing phone query. Pass the officer patrol number matching station primary/backup.",
        },
        { status: 400 }
      )
    );
  }

  const stations = await prisma.station.findMany({
    select: { id: true, primaryPhone: true, backupPhone: true },
  });
  const matchingStationIds = stations
    .filter(
      (station) =>
        phonesMatch(patrolPhone, station.primaryPhone) ||
        phonesMatch(patrolPhone, station.backupPhone)
    )
    .map((station) => station.id);

  const suffix = normalizePhone(patrolPhone)?.slice(-9) ?? "";
  const scopeFilters = [
    ...(matchingStationIds.length
      ? [{ stationId: { in: matchingStationIds } }]
      : []),
    ...(suffix
      ? [
          { patrolPrimaryOverride: { contains: suffix } },
          { patrolSecondaryOverride: { contains: suffix } },
        ]
      : []),
  ];

  const syncedAt = new Date().toISOString();
  if (scopeFilters.length === 0) {
    return securityHeaders(
      NextResponse.json({
        homes: [],
        count: 0,
        syncedAt,
        patrolPhone,
        stationCount: 0,
      })
    );
  }

  const devices = await prisma.device.findMany({
    where: {
      reviewStatus: "APPROVED",
      OR: scopeFilters,
    },
    include: { station: true },
    orderBy: { deviceId: "asc" },
    take: 5000,
  });

  const homes = devices
    .map((device) => {
      const patrol = effectivePatrol(device, device.station);
      return {
        deviceId: device.deviceId,
        ownerName: device.ownerName,
        phone: device.simNumber,
        lat: device.lat,
        lon: device.lon,
        landmark: device.landmark,
        gatePhotoUrl: absoluteMediaUrl(device.gatePhotoPath, request),
        station: {
          id: device.station.id,
          name: device.station.name,
          status: device.station.status,
        },
        patrolPrimary: patrol.primary,
        patrolSecondary: patrol.secondary,
        lastProvisionedAt: device.lastProvisionedAt,
        configVersion: device.configVersion,
      };
    })
    .filter(
      (home) =>
        phonesMatch(patrolPhone, home.patrolPrimary) ||
        phonesMatch(patrolPhone, home.patrolSecondary)
    );

  return securityHeaders(
    NextResponse.json({
      homes,
      count: homes.length,
      syncedAt,
      patrolPhone,
      stationCount: matchingStationIds.length,
    })
  );
}

export function POST() {
  return securityHeaders(new NextResponse("Method Not Allowed", { status: 405 }));
}
