import { getI18n } from "@/lib/i18n-server";
import LanguageSelector from "@/components/LanguageSelector";
import Link from "next/link";
import { logoutFromDiary } from "@/app/diary/login/actions";
import { getDiaryIdentitySlug } from "@/lib/diary-auth";
import { getDiaryUserBySlug } from "@/features/diary/repository";
import { BookHeart, LogOut, UserRound } from "lucide-react";

export default async function DiaryTopBar() {
  const { t, locale } = await getI18n();
  const identitySlug = await getDiaryIdentitySlug();
  const user = getDiaryUserBySlug(identitySlug);

  return (
    <header className="sticky top-0 z-20 border-b border-stone-200/80 bg-[#fbfaf7]/90 px-5 py-4 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3">
        <Link href="/diary" className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-stone-900 text-white shadow-sm">
            <BookHeart className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="block text-xs font-semibold uppercase tracking-[0.22em] text-rose-500">
              Cocoinanut
            </span>
            <span className="mt-1 block truncate text-xl font-bold text-stone-900">
              {t("生活日记")}
            </span>
          </span>
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <LanguageSelector locale={locale} />
          {user && (
            <span className="inline-flex items-center gap-2 rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm font-semibold text-stone-700 shadow-sm">
              <UserRound className="h-4 w-4" aria-hidden="true" />
              {user.name}
            </span>
          )}
          <form action={logoutFromDiary}>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg border border-stone-200 bg-white px-4 py-2 text-sm font-semibold text-stone-700 shadow-sm transition hover:border-stone-300 hover:bg-stone-50"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              {t("退出")}
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
