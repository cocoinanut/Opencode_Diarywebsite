import { notebookLabel } from "@/features/diary/defaults";
import { getI18n } from "@/lib/i18n-server";
import Link from "next/link";
import { notFound } from "next/navigation";
import DiaryTopBar from "@/features/diary/components/DiaryTopBar";
import { formatDiaryDate } from "@/features/diary/format";
import { getNotebookDetail } from "@/features/diary/repository";
import { requireDiaryAuth } from "@/lib/diary-auth";
import { ArrowLeft, FileText, PenLine, Settings, SlidersHorizontal } from "lucide-react";

interface NotebookPageProps {
  params: Promise<{
    notebookSlug: string;
  }>;
  searchParams: Promise<{
    status?: string;
  }>;
}

export default async function NotebookPage({
  params,
  searchParams,
}: NotebookPageProps) {
  const { t, locale } = await getI18n();
  await requireDiaryAuth();
  const { notebookSlug } = await params;
  const { status } = await searchParams;
  const activeStatus =
    status === "draft" || status === "published" ? status : "";
  const detail = getNotebookDetail(notebookSlug, { status: activeStatus });

  if (!detail) {
    notFound();
  }

  const { notebook, entries } = detail;

  return (
    <main className="min-h-screen bg-[#fbfaf7] text-stone-900">
      <DiaryTopBar />
      <div className="mx-auto w-full max-w-5xl px-5 py-8">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <Link
              href="/diary"
              className="inline-flex items-center gap-2 text-sm font-semibold text-stone-500 transition hover:text-stone-900"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              {t("返回日记本")}
            </Link>
            <div className="mt-5 flex items-center gap-3">
              <span
                className="h-4 w-4 rounded-full"
                style={{ backgroundColor: notebook.color }}
              />
              <h1 className="text-4xl font-bold">{notebookLabel(t, notebook.slug, "name", notebook.name)}</h1>
            </div>
            {notebook.description && (
              <p className="mt-4 max-w-2xl text-base leading-7 text-stone-600">
                {notebookLabel(t, notebook.slug, "description", notebook.description)}
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/diary/${notebook.slug}/new`}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-stone-900 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-stone-700"
            >
              <PenLine className="h-4 w-4" aria-hidden="true" />
              {t("新写一篇")}
            </Link>
            <Link
              href={`/diary/${notebook.slug}/settings`}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-stone-200 bg-white px-5 py-3 text-sm font-semibold text-stone-700 shadow-sm transition hover:border-stone-300 hover:bg-stone-50"
            >
              <Settings className="h-4 w-4" aria-hidden="true" />
              {t("设置")}
            </Link>
          </div>
        </div>

        {notebook.archivedAt && (
          <div className="mt-8 rounded-xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm leading-6 text-amber-800">
            {t("这个日记本已归档，不会显示在首页。你可以在设置页恢复它。")}
          </div>
        )}

        <nav className="mt-8 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-2 pr-2 text-sm font-semibold text-stone-500">
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            {t("筛选")}
          </span>
          {[
            { href: `/diary/${notebook.slug}`, label: t("全部"), value: "" },
            {
              href: `/diary/${notebook.slug}?status=published`,
              label: t("已记录"),
              value: "published",
            },
            {
              href: `/diary/${notebook.slug}?status=draft`,
              label: t("草稿"),
              value: "draft",
            },
          ].map((item) => (
            <Link
              key={item.value || "all"}
              href={item.href}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                activeStatus === item.value
                  ? "bg-stone-900 text-white"
                  : "border border-stone-200 bg-white text-stone-700 shadow-sm hover:border-stone-300 hover:bg-stone-50"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="mt-8 space-y-4">
          {entries.length === 0 ? (
            <div className="rounded-xl border border-dashed border-stone-300 bg-white px-5 py-12 text-center text-stone-500">
              {t("这个日记本还没有内容。")}
            </div>
          ) : (
            entries.map((entry) => (
              <Link
                key={entry.id}
                href={`/diary/${notebook.slug}/entries/${entry.id}`}
                className="group block rounded-lg border border-stone-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-stone-300 hover:shadow-md"
              >
                <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                  <div>
                    <h2 className="flex items-center gap-2 text-2xl font-bold">
                      <FileText className="h-5 w-5 text-stone-400 transition group-hover:text-rose-500" aria-hidden="true" />
                      {entry.title}
                    </h2>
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
              </Link>
            ))
          )}
        </div>
      </div>
    </main>
  );
}
