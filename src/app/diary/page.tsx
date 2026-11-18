import { getI18n } from "@/lib/i18n-server";
import Link from "next/link";
import DiaryTopBar from "@/features/diary/components/DiaryTopBar";
import { ensureDefaultNotebooks, notebookLabel } from "@/features/diary/defaults";
import { formatDiaryDate } from "@/features/diary/format";
import { listNotebookSummaries } from "@/features/diary/repository";
import { requireDiaryAuth } from "@/lib/diary-auth";
import {
  Archive,
  Bot,
  CalendarClock,
  FileText,
  ImageIcon,
  ListChecks,
  Plus,
  Search,
  Sparkles,
} from "lucide-react";

export default async function DiaryHomePage() {
  const { t, locale } = await getI18n();
  await requireDiaryAuth();
  await ensureDefaultNotebooks();
  const notebooks = listNotebookSummaries();
  const actions = [
    { href: "/diary/search", label: t("搜索"), icon: Search },
    { href: "/diary/ai", label: t("AI 助手"), icon: Bot },
    { href: "/diary/wishes", label: t("愿望进度"), icon: ListChecks },
    { href: "/diary/timeline", label: t("未来时间线"), icon: CalendarClock },
    { href: "/diary/conflict-reviews", label: t("分歧复盘台"), icon: Sparkles },
    { href: "/diary/drafts", label: t("草稿"), icon: FileText },
    { href: "/diary/media", label: t("图片"), icon: ImageIcon },
    { href: "/diary/notebooks/archived", label: t("已归档"), icon: Archive },
  ];

  return (
    <main className="min-h-screen bg-[#fbfaf7] text-stone-900">
      <DiaryTopBar />
      <div className="mx-auto w-full max-w-6xl px-5 py-8">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(360px,560px)] lg:items-end">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.22em] text-rose-500">
              Notebooks
            </p>
            <h1 className="mt-3 text-4xl font-bold leading-tight">
              {t("你们的日记本")}
            </h1>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {actions.map((action) => {
              const Icon = action.icon;
              return (
                <Link
                  key={action.href}
                  href={action.href}
                  className="inline-flex items-center gap-3 rounded-lg border border-stone-200 bg-white px-4 py-3 text-sm font-semibold text-stone-700 shadow-sm transition hover:border-stone-300 hover:bg-stone-50"
                >
                  <Icon className="h-4 w-4 text-stone-500" aria-hidden="true" />
                  {action.label}
                </Link>
              );
            })}
            <Link
              href="/diary/notebooks/new"
              className="inline-flex items-center gap-3 rounded-lg bg-stone-900 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-stone-700 sm:col-span-2"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              {t("新建日记本")}
            </Link>
          </div>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {notebooks.map((notebook) => (
            <Link
              key={notebook.id}
              href={`/diary/${notebook.slug}`}
              className="group rounded-lg border border-stone-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-stone-300 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-4">
                <span
                  className="h-4 w-4 rounded-full ring-4 ring-stone-100"
                  style={{ backgroundColor: notebook.color }}
                />
                <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-stone-600 transition group-hover:bg-stone-900 group-hover:text-white">
                  {notebook.entryCount} {locale === "en" && notebook.entryCount === 1 ? "entry" : t("篇")}
                </span>
              </div>
              <h2 className="mt-5 text-2xl font-bold">{notebookLabel(t, notebook.slug, "name", notebook.name)}</h2>
              <p className="mt-3 min-h-[3.5rem] text-sm leading-6 text-stone-600">
                {notebookLabel(t, notebook.slug, "description", notebook.description) || t("还没有描述。")}
              </p>
              <p className="mt-5 text-xs font-medium uppercase tracking-[0.16em] text-stone-400">
                {notebook.lastEntryDate
                  ? formatDiaryDate(notebook.lastEntryDate, locale)
                  : t("暂无日记")}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
