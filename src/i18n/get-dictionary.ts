import { cache } from "react";
import { cookies } from "next/headers";
import {
  defaultLocale,
  isLocale,
  LOCALE_COOKIE,
  type Locale,
} from "@/i18n/config";
import { dictionaries, type Dictionary } from "@/i18n/dictionaries";

export const getLocale = cache(async (): Promise<Locale> => {
  const jar = await cookies();
  const value = jar.get(LOCALE_COOKIE)?.value;
  return isLocale(value) ? value : defaultLocale;
});

export const getDictionary = cache(async (): Promise<{ locale: Locale; dict: Dictionary }> => {
  const locale = await getLocale();
  return { locale, dict: dictionaries[locale] };
});

export function formatDate(date: Date, locale: Locale) {
  return date.toLocaleString(locale === "fr" ? "fr-CD" : "en-GB");
}
