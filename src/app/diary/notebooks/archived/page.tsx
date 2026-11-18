import { notebookLabel } from "@/features/diary/defaults";
import { getI18n } from "@/lib/i18n-server";
import Link from "next/link";
import DiaryTopBar from "@/features/diary/components/DiaryTopBar";
import { restoreNotebookAction } from "@/features/diary/actions";
import { formatDiaryDate } from "@/features/diary/format";
import { listArchivedNotebookSummaries } from "@/features/diary/repository";
import { requireDiaryAuth } from "@/lib/diary-auth";

export default async function ArchivedNotebooksPage() {
  const { t, locale } = await getI18n();
  await requireDiaryAuth();
  const notebooks = listArchivedNotebookSummaries();

  return (
    <main className="min-h-screen bg-[#fbfaf7] text-stone-900">
      <DiaryTopBar />
      <div className="mx-auto w-full max-w-5xl px-5 py-8">
        <Link href="/diary" className="text-sm font-semibold text-stone-500">
          {t("返回日记本")}
        </Link>
        <h1 className="mt-5 text-4xl font-bold">{t("已归档日记本")}</h1>

        <div className="mt-8 space-y-4">
          {notebooks.length === 0 ? (
            <div className="rounded-xl border border-dashed border-stone-300 bg-white px-5 py-12 text-center text-stone-500">
              {t("还没有归档的日记本。")}
            </div>
          ) : (
            notebooks.map((notebook) => (
              <section
                key={notebook.id}
                className="rounded-xl border border-stone-200 bg-white p-5"
              >
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div>
                    <Link
                      href={`/diary/${notebook.slug}`}
                      className="text-2xl font-bold"
                    >
                      {notebookLabel(t, notebook.slug, "name", notebook.name)}
                    </Link>
                    <p className="mt-2 text-sm leading-6 text-stone-600">
                      {notebookLabel(t, notebook.slug, "description", notebook.description) || t("还没有描述。")}
                    </p>
                    <p className="mt-3 text-xs font-medium uppercase tracking-[0.16em] text-stone-400">
                      {notebook.lastEntryDate
                        ? formatDiaryDate(notebook.lastEntryDate, locale)
                        : t("暂无日记")}
                    </p>
                  </div>
                  <form action={restoreNotebookAction}>
                    <input
                      type="hidden"
                      name="notebookSlug"
                      value={notebook.slug}
                    />
                    <button
                      type="submit"
                      className="rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm font-semibold text-stone-700 transition hover:border-stone-300 hover:bg-stone-50"
                    >
                      {t("恢复")}
                    </button>
                  </form>
                </div>
              </section>
            ))
          )}
        </div>
      </div>
    </main>
  );
}
