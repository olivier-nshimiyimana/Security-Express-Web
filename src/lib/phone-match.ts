/** National-digit matching aligned with the Android officer app (DRC/FR/RW prefixes). */

function stripCountryCode(digits: string, countryCode: string, nationalLength: number) {
  if (
    digits.length === countryCode.length + nationalLength &&
    digits.startsWith(countryCode)
  ) {
    return digits.slice(countryCode.length);
  }
  return digits;
}

export function normalizePhone(raw: string | null | undefined): string | null {
  if (!raw?.trim()) return null;
  let digits = raw.replace(/\D/g, "").replace(/^0+/, "");
  if (!digits) return null;
  digits = stripCountryCode(digits, "243", 9);
  digits = stripCountryCode(digits, "33", 9);
  digits = stripCountryCode(digits, "250", 9);
  return digits;
}

export function phonesMatch(a: string | null | undefined, b: string | null | undefined) {
  const left = normalizePhone(a);
  const right = normalizePhone(b);
  if (!left || !right) return false;
  if (left === right) return true;
  const suffixLen = Math.min(9, left.length, right.length);
  if (suffixLen < 7) return false;
  return left.slice(-suffixLen) === right.slice(-suffixLen);
}
