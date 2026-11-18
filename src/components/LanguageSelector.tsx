import { Languages } from "lucide-react";
import { changeLanguage } from "@/app/language-action";
import type { Locale } from "@/lib/i18n";

export default function LanguageSelector({ locale }: { locale: Locale }) {
  const nextLocale = locale === "en" ? "zh-CN" : "en";
  return (
    <form action={changeLanguage}>
      <button
        type="submit"
        name="locale"
        value={nextLocale}
        lang={nextLocale}
        className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-sm font-semibold text-stone-700 hover:bg-stone-100"
      >
        <Languages size={16} aria-hidden="true" />
        {nextLocale === "en" ? "English" : "\u4e2d\u6587"}
      </button>
    </form>
  );
}
