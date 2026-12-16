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

/** Digits for sms: URI — keep leading +, drop spaces/dashes/parentheses. */
export function normalizeSmsRecipient(simNumber: string) {
  const trimmed = simNumber.trim();
  if (!trimmed) return "";
  const hasPlus = trimmed.startsWith("+") || trimmed.startsWith("00");
  let digits = trimmed.replace(/\D/g, "");
  if (trimmed.startsWith("00")) digits = digits.replace(/^00/, "");
  if (!digits) return "";
  return hasPlus ? `+${digits}` : digits;
}

/**
 * Cross-platform SMS compose links.
 * - Android: prefer smsto:+243…?body=… (Chrome often ignores sms: via JS redirect)
 * - iOS:     sms:+243…&body=…  (?body= often fails with “Could not start conversation”)
 */
export function buildSmsDeepLinks(simNumber: string, body: string) {
  const to = normalizeSmsRecipient(simNumber);
  const encoded = encodeURIComponent(body);
  const dest = to || "";
  return {
    to,
    /** Android Messages / most OEMs */
    android: dest ? `smsto:${dest}?body=${encoded}` : `smsto:?body=${encoded}`,
    /** Fallback if smsto is blocked */
    androidSms: dest ? `sms:${dest}?body=${encoded}` : `sms:?body=${encoded}`,
    ios: dest ? `sms:${dest}&body=${encoded}` : `sms:&body=${encoded}`,
    universal: dest ? `sms:${dest}?&body=${encoded}` : `sms:?&body=${encoded}`,
  };
}

/** @deprecated Prefer buildSmsDeepLinks + SmsComposeButton for mobile. */
export function buildSmsDeepLink(simNumber: string, body: string) {
  return buildSmsDeepLinks(simNumber, body).universal;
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
  const links = buildSmsDeepLinks(device.simNumber, payload);
  return {
    payload,
    smsLink: links.universal,
    smsLinks: links,
    patrol,
  };
}
