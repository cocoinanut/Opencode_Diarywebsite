"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { translator, type Locale } from "@/lib/i18n";

const LocaleContext = createContext<Locale>("zh-CN");

export function LocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>;
}

export function useI18n() {
  const locale = useContext(LocaleContext);
  return useMemo(() => ({ locale, t: translator(locale) }), [locale]);
}
