import { english } from "./messages";

export const LOCALE_COOKIE = "cocoinanut-locale";
export type Locale = "zh-CN" | "en";
export type Translate = (message: string) => string;

export function normalizeLocale(value: unknown): Locale {
  return value === "en" ? "en" : "zh-CN";
}

export function translator(locale: Locale): Translate {
  return (message) =>
    locale === "en" && Object.hasOwn(english, message) ? english[message] : message;
}
