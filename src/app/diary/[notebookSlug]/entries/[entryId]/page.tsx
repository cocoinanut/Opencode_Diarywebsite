import { notebookLabel } from "@/features/diary/defaults";
import { getI18n } from "@/lib/i18n-server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteEntryAction } from "@/features/diary/actions";
import DiaryTopBar from "@/features/diary/components/DiaryTopBar";
import EntryComments from "@/features/diary/components/EntryComments";
import MarkdownPreview from "@/features/diary/components/MarkdownPreview";
import { formatDiaryDate } from "@/features/diary/format";
import { getEntryById } from "@/features/diary/repository";
import { requireDiaryAuth } from "@/lib/diary-auth";
import { ArrowLeft, CalendarDays, Pencil, Smile, Trash2, UserRound } from "lucide-react";

interface EntryPageProps {
  params: Promise<{
    notebookSlug: string;
    entryId: string;
  }>;
}

export default async function EntryPage({ params }: EntryPageProps) {
  const { t, locale } = await getI18n();
  await requireDiaryAuth();
  const { notebookSlug, entryId } = await params;
  const entry = getEntryById(entryId);

  if (!entry || entry.notebook.slug !== notebookSlug) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-[#fbfaf7] text-stone-900">
      <DiaryTopBar />
      <article className="mx-auto w-full max-w-4xl px-5 py-8">
        <Link
          href={`/diary/${entry.notebook.slug}`}
          className="inline-flex items-center gap-2 text-sm font-semibold text-stone-500 transition hover:text-stone-900"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {t("返回")}{" "}{notebookLabel(t, entry.notebook.slug, "name", entry.notebook.name)}
        </Link>
        <div className="mt-6 flex flex-col gap-5 border-b border-stone-200 pb-6 md:flex-row md:items-start md:justify-between">
          <div>
            <h1 className="text-4xl font-bold leading-tight">{entry.title}</h1>
            <div className="mt-4 flex flex-wrap gap-3 text-sm font-medium text-stone-500">
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="h-4 w-4" aria-hidden="true" />
                {formatDiaryDate(entry.entryDate, locale)}
              </span>
              {entry.author && (
                <span className="inline-flex items-center gap-1.5">
                  <UserRound className="h-4 w-4" aria-hidden="true" />
                  {entry.author}
                </span>
              )}
              {entry.mood && (
                <span className="inline-flex items-center gap-1.5">
                  <Smile className="h-4 w-4" aria-hidden="true" />
                  {entry.mood}
                </span>
              )}
            </div>
            {entry.tags.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {entry.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-stone-600"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
          <div className="flex gap-2">
            <Link
              href={`/diary/${entry.notebook.slug}/entries/${entry.id}/edit`}
              className="inline-flex items-center gap-2 rounded-lg border border-stone-200 bg-white px-4 py-2 text-sm font-semibold text-stone-700 shadow-sm transition hover:border-stone-300 hover:bg-stone-50"
            >
              <Pencil className="h-4 w-4" aria-hidden="true" />
              {t("编辑")}
            </Link>
            <form action={deleteEntryAction}>
              <input type="hidden" name="notebookSlug" value={entry.notebook.slug} />
              <input type="hidden" name="entryId" value={entry.id} />
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-lg border border-rose-200 bg-white px-4 py-2 text-sm font-semibold text-rose-700 shadow-sm transition hover:border-rose-300 hover:bg-rose-50"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                {t("删除")}
              </button>
            </form>
          </div>
        </div>

        <div className="py-8">
          <MarkdownPreview locale={locale} content={entry.content} />
        </div>
        <EntryComments entry={entry} locale={locale} />
      </article>
    </main>
  );
}
