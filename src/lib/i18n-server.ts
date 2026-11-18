import { cookies } from "next/headers";
import { LOCALE_COOKIE, normalizeLocale, translator } from "./i18n";

export async function getI18n() {
  const locale = normalizeLocale((await cookies()).get(LOCALE_COOKIE)?.value);
  return { locale, t: translator(locale) };
}
