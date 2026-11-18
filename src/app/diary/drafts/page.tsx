import { notebookLabel } from "@/features/diary/defaults";
import { getI18n } from "@/lib/i18n-server";
import Link from "next/link";
import DiaryTopBar from "@/features/diary/components/DiaryTopBar";
import { formatDiaryDate } from "@/features/diary/format";
import { searchEntries } from "@/features/diary/repository";
import { requireDiaryAuth } from "@/lib/diary-auth";

export default async function DiaryDraftsPage() {
  const { t, locale } = await getI18n();
  await requireDiaryAuth();
  const drafts = searchEntries({ status: "draft" });

  return (
    <main className="min-h-screen bg-[#fbfaf7] text-stone-900">
      <DiaryTopBar />
      <div className="mx-auto w-full max-w-5xl px-5 py-8">
        <Link href="/diary" className="text-sm font-semibold text-stone-500">
          {t("返回日记本")}
        </Link>
        <h1 className="mt-5 text-4xl font-bold">{t("草稿")}</h1>

        <div className="mt-8 space-y-4">
          {drafts.length === 0 ? (
            <div className="rounded-xl border border-dashed border-stone-300 bg-white px-5 py-12 text-center text-stone-500">
              {t("现在没有草稿。")}
            </div>
          ) : (
            drafts.map((entry) => (
              <Link
                key={entry.id}
                href={`/diary/${entry.notebookSlug}/entries/${entry.id}/edit`}
                className="block rounded-xl border border-stone-200 bg-white p-5 transition hover:-translate-y-0.5 hover:border-stone-300 hover:shadow-sm"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-stone-400">
                  {notebookLabel(t, entry.notebookSlug, "name", entry.notebookName ?? "")}
                </p>
                <h2 className="mt-2 text-2xl font-bold">{entry.title}</h2>
                <p className="mt-2 text-sm font-medium text-stone-500">
                  {formatDiaryDate(entry.entryDate, locale)}
                  {entry.author ? ` · ${entry.author}` : ""}
                </p>
                {entry.excerpt && (
                  <p className="mt-4 text-base leading-7 text-stone-600">
                    {entry.excerpt}
                  </p>
                )}
              </Link>
            ))
          )}
        </div>
      </div>
    </main>
  );
}
