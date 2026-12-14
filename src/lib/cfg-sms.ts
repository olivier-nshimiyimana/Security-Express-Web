import type { Device, Station } from "@prisma/client";
import { getTtgoAdminPin } from "@/lib/env";

export type PatrolAssignment = {
  primary: string;
  secondary: string;
};

export function effectivePatrol(
  device: Pick<Device, "patrolPrimaryOverride" | "patrolSecondaryOverride">,
  station: Pick<Station, "primaryPhone" | "backupPhone">
): PatrolAssignment {
  return {
    primary: device.patrolPrimaryOverride?.trim() || station.primaryPhone,
    secondary: device.patrolSecondaryOverride?.trim() || station.backupPhone || "",
  };
}

export function buildCfgSms(input: {
  deviceId: string;
  primary: string;
  secondary: string;
  lat: number;
  lon: number;
  landmark: string;
  pin?: string;
}) {
  const pin = input.pin ?? getTtgoAdminPin();
  const gps = `${input.lat},${input.lon}`;
  const ref = input.landmark.replace(/#/g, " ").trim() || "Adresse Non Definie";
  const parts = [
    `CFG#PIN:${pin}`,
    `ID:${input.deviceId}`,
    `P1:${input.primary}`,
  ];
  if (input.secondary) {
    parts.push(`P2:${input.secondary}`);
  }
  parts.push(`GPS:${gps}`);
  parts.push(`REF:${ref}`);
  return parts.join("#");
}

export function buildSmsDeepLink(simNumber: string, body: string) {
  const normalized = simNumber.replace(/\s+/g, "");
  return `sms:${normalized}?body=${encodeURIComponent(body)}`;
}

export function deviceWithStationCfg(
  device: Device & { station: Station },
  pin?: string
) {
  const patrol = effectivePatrol(device, device.station);
  const payload = buildCfgSms({
    deviceId: device.deviceId,
    primary: patrol.primary,
    secondary: patrol.secondary,
    lat: device.lat,
    lon: device.lon,
    landmark: device.landmark,
    pin,
  });
  return {
    payload,
    smsLink: buildSmsDeepLink(device.simNumber, payload),
    patrol,
  };
}
