import { NextRequest, NextResponse } from "next/server";
import { effectivePatrol } from "@/lib/cfg-sms";
import { prisma } from "@/lib/db";
import { getOfficerApiKey } from "@/lib/env";
import {
  clientIp,
  rateLimit,
  safeEqualString,
  securityHeaders,
} from "@/lib/security";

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

  const devices = await prisma.device.findMany({
    where: { reviewStatus: "APPROVED" },
    include: { station: true },
    orderBy: { deviceId: "asc" },
    take: 5000,
  });

  const homes = devices.map((device) => {
    const patrol = effectivePatrol(device, device.station);
    return {
      deviceId: device.deviceId,
      ownerName: device.ownerName,
      phone: device.simNumber,
      lat: device.lat,
      lon: device.lon,
      landmark: device.landmark,
      gatePhotoUrl: device.gatePhotoPath,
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
  });

  return securityHeaders(NextResponse.json({ homes, count: homes.length }));
}

export function POST() {
  return securityHeaders(new NextResponse("Method Not Allowed", { status: 405 }));
}
