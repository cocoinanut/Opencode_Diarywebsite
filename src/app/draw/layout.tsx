import type { ReactNode } from "react";
import LanguageSelector from "@/components/LanguageSelector";
import { getI18n } from "@/lib/i18n-server";

export default async function DrawLayout({ children }: { children: ReactNode }) {
  const { locale } = await getI18n();
  return (
    <div className="[&_.min-h-screen]:min-h-[calc(100dvh-3rem)]">
      <div className="flex h-12 items-center justify-end border-b border-stone-200 bg-white px-4">
        <LanguageSelector locale={locale} />
      </div>
      {children}
    </div>
  );
}
