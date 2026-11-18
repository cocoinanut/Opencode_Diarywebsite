import { notebookLabel } from "@/features/diary/defaults";
import { getI18n } from "@/lib/i18n-server";
import Link from "next/link";
import DiaryTopBar from "@/features/diary/components/DiaryTopBar";
import { formatDiaryDate } from "@/features/diary/format";
import { listNotebookSummaries, searchEntries } from "@/features/diary/repository";
import { requireDiaryAuth } from "@/lib/diary-auth";
import { ArrowLeft, Search } from "lucide-react";

interface DiarySearchPageProps {
  searchParams: Promise<{
    q?: string;
    notebook?: string;
    status?: string;
    tag?: string;
    from?: string;
    to?: string;
  }>;
}

export default async function DiarySearchPage({
  searchParams,
}: DiarySearchPageProps) {
  const { t, locale } = await getI18n();
  await requireDiaryAuth();
  const filters = await searchParams;
  const notebooks = listNotebookSummaries();
  const entries = searchEntries({
    query: filters.q,
    notebookSlug: filters.notebook,
    status: filters.status,
    tag: filters.tag,
    from: filters.from,
    to: filters.to,
  });

  return (
    <main className="min-h-screen bg-[#fbfaf7] text-stone-900">
      <DiaryTopBar />
      <div className="mx-auto w-full max-w-5xl px-5 py-8">
        <Link
          href="/diary"
          className="inline-flex items-center gap-2 text-sm font-semibold text-stone-500 transition hover:text-stone-900"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {t("返回日记本")}
        </Link>
        <h1 className="mt-5 text-4xl font-bold">{t("搜索日记")}</h1>

        <form className="mt-8 rounded-xl border border-stone-200 bg-white p-5">
          <div className="grid gap-4 md:grid-cols-[1fr_180px_160px]">
            <label className="space-y-2">
              <span className="text-sm font-medium text-stone-600">{t("关键词")}</span>
              <input
                name="q"
                defaultValue={filters.q}
                className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-stone-900 outline-none transition focus:border-rose-300 focus:ring-4 focus:ring-rose-100"
              />
            </label>
            <label className="space-y-2">
              <span className="text-sm font-medium text-stone-600">{t("日记本")}</span>
              <select
                name="notebook"
                defaultValue={filters.notebook ?? ""}
                className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-stone-900 outline-none transition focus:border-rose-300 focus:ring-4 focus:ring-rose-100"
              >
                <option value="">{t("全部")}</option>
                {notebooks.map((notebook) => (
                  <option key={notebook.id} value={notebook.slug}>
                    {notebookLabel(t, notebook.slug, "name", notebook.name)}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-2">
              <span className="text-sm font-medium text-stone-600">{t("状态")}</span>
              <select
                name="status"
                defaultValue={filters.status ?? ""}
                className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-stone-900 outline-none transition focus:border-rose-300 focus:ring-4 focus:ring-rose-100"
              >
                <option value="">{t("全部")}</option>
                <option value="published">{t("已记录")}</option>
                <option value="draft">{t("草稿")}</option>
              </select>
            </label>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-[1fr_160px_160px_auto]">
            <label className="space-y-2">
              <span className="text-sm font-medium text-stone-600">{t("标签")}</span>
              <input
                name="tag"
                defaultValue={filters.tag}
                className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-stone-900 outline-none transition focus:border-rose-300 focus:ring-4 focus:ring-rose-100"
              />
            </label>
            <label className="space-y-2">
              <span className="text-sm font-medium text-stone-600">{t("从")}</span>
              <input
                name="from"
                type="date"
                defaultValue={filters.from}
                className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-stone-900 outline-none transition focus:border-rose-300 focus:ring-4 focus:ring-rose-100"
              />
            </label>
            <label className="space-y-2">
              <span className="text-sm font-medium text-stone-600">{t("到")}</span>
              <input
                name="to"
                type="date"
                defaultValue={filters.to}
                className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-stone-900 outline-none transition focus:border-rose-300 focus:ring-4 focus:ring-rose-100"
              />
            </label>
            <div className="flex items-end">
              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-stone-900 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-stone-700"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
                {t("搜索")}
              </button>
            </div>
          </div>
        </form>

        <section className="mt-8 space-y-4">
          {entries.length === 0 ? (
            <div className="rounded-xl border border-dashed border-stone-300 bg-white px-5 py-12 text-center text-stone-500">
              {t("没有找到匹配的日记。")}
            </div>
          ) : (
            entries.map((entry) => (
              <Link
                key={entry.id}
                href={`/diary/${entry.notebookSlug}/entries/${entry.id}`}
                className="block rounded-lg border border-stone-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-stone-300 hover:shadow-md"
              >
                <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-stone-400">
                      {notebookLabel(t, entry.notebookSlug, "name", entry.notebookName ?? "")}
                    </p>
                    <h2 className="mt-2 text-2xl font-bold">{entry.title}</h2>
                    <p className="mt-2 text-sm font-medium text-stone-500">
                      {formatDiaryDate(entry.entryDate, locale)}
                      {entry.author ? ` · ${entry.author}` : ""}
                      {entry.mood ? ` · ${entry.mood}` : ""}
                    </p>
                  </div>
                  {entry.status === "draft" && (
                    <span className="w-fit rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
                      {t("草稿")}
                    </span>
                  )}
                </div>
                {entry.excerpt && (
                  <p className="mt-4 text-base leading-7 text-stone-600">
                    {entry.excerpt}
                  </p>
                )}
              </Link>
            ))
          )}
        </section>
      </div>
    </main>
  );
}
