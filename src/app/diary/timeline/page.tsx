import { getI18n } from "@/lib/i18n-server";
import Link from "next/link";
import {
  createTimelineItemAction,
  updateTimelineItemStatusAction,
} from "@/features/diary/structured-actions";
import DiaryTopBar from "@/features/diary/components/DiaryTopBar";
import { formatDiaryDate } from "@/features/diary/format";
import { listTimelineItems } from "@/features/diary/repository";
import { requireDiaryAuth } from "@/lib/diary-auth";
import { ArrowLeft, ExternalLink, Plus, RefreshCw, WandSparkles } from "lucide-react";

const TIMELINE_STATUSES = [
  { value: "planned", label: "计划中" },
  { value: "in-progress", label: "进行中" },
  { value: "done", label: "已完成" },
] as const;

const STATUS_STYLES: Record<string, string> = {
  planned: "bg-sky-50 text-sky-700",
  "in-progress": "bg-amber-50 text-amber-800",
  done: "bg-emerald-50 text-emerald-700",
};

function getStatusLabel(value: string) {
  return (
    TIMELINE_STATUSES.find((status) => status.value === value)?.label ?? value
  );
}

interface DiaryTimelinePageProps {
  searchParams: Promise<{
    error?: string;
    imported?: string;
  }>;
}

export default async function DiaryTimelinePage({
  searchParams,
}: DiaryTimelinePageProps) {
  const { t, locale } = await getI18n();
  await requireDiaryAuth();
  const { error, imported } = await searchParams;
  const items = listTimelineItems();

  return (
    <main className="min-h-screen bg-[#fbfaf7] text-stone-900">
      <DiaryTopBar />
      <div className="mx-auto w-full max-w-6xl px-5 py-8">
        <Link
          href="/diary"
          className="inline-flex items-center gap-2 text-sm font-semibold text-stone-500 transition hover:text-stone-900"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {t("返回日记本")}
        </Link>

        <div className="mt-5 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.22em] text-rose-500">
              Timeline
            </p>
            <h1 className="mt-3 text-4xl font-bold">{t("未来时间线")}</h1>
          </div>
          <Link
            href="/diary/ai"
            className="inline-flex w-fit items-center gap-2 rounded-lg border border-stone-200 bg-white px-5 py-3 text-sm font-semibold text-stone-700 shadow-sm transition hover:border-stone-300 hover:bg-stone-50"
          >
            <WandSparkles className="h-4 w-4" aria-hidden="true" />
            {t("从 AI 结果导入")}
          </Link>
        </div>

        {error && (
          <div className="mt-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {t(error)}
          </div>
        )}

        {imported && (
          <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            {t("已保存 AI 建议到未来时间线。")}
          </div>
        )}

        <form
          action={createTimelineItemAction}
          className="mt-8 rounded-xl border border-stone-200 bg-white p-5"
        >
          <div className="grid gap-4 md:grid-cols-[1fr_160px_160px]">
            <label className="space-y-2">
              <span className="text-sm font-medium text-stone-600">{t("标题")}</span>
              <input
                name="title"
                required
                className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-stone-900 outline-none transition focus:border-rose-300 focus:ring-4 focus:ring-rose-100"
              />
            </label>
            <label className="space-y-2">
              <span className="text-sm font-medium text-stone-600">{t("日期")}</span>
              <input
                name="targetDate"
                type="date"
                className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-stone-900 outline-none transition focus:border-rose-300 focus:ring-4 focus:ring-rose-100"
              />
            </label>
            <label className="space-y-2">
              <span className="text-sm font-medium text-stone-600">{t("状态")}</span>
              <select
                name="status"
                defaultValue="planned"
                className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-stone-900 outline-none transition focus:border-rose-300 focus:ring-4 focus:ring-rose-100"
              >
                {TIMELINE_STATUSES.map((status) => (
                  <option key={status.value} value={status.value}>
                    {t(status.label)}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className="mt-4 block space-y-2">
            <span className="text-sm font-medium text-stone-600">{t("描述")}</span>
            <textarea
              name="description"
              rows={4}
              className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-stone-900 outline-none transition focus:border-rose-300 focus:ring-4 focus:ring-rose-100"
            />
          </label>
          <button
            type="submit"
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-stone-900 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-stone-700"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            {t("添加节点")}
          </button>
        </form>

        <section className="mt-8 space-y-4">
          {items.length === 0 ? (
            <div className="rounded-xl border border-dashed border-stone-300 bg-white px-5 py-12 text-center text-stone-500">
              {t("还没有时间线节点。")}
            </div>
          ) : (
            items.map((item) => (
              <article
                key={item.id}
                className="grid gap-4 rounded-xl border border-stone-200 bg-white p-5 md:grid-cols-[180px_1fr]"
              >
                <div>
                  <p className="text-sm font-semibold text-stone-500">
                    {item.targetDate ? formatDiaryDate(item.targetDate, locale) : t("未定时间")}
                  </p>
                  <span
                    className={`mt-3 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                      STATUS_STYLES[item.status] ?? "bg-stone-100 text-stone-600"
                    }`}
                  >
                    {t(getStatusLabel(item.status))}
                  </span>
                </div>
                <div>
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <h2 className="text-2xl font-bold">{item.title}</h2>
                      <p className="mt-2 text-xs font-medium uppercase tracking-[0.14em] text-stone-400">
                        {item.source}
                      </p>
                      {item.sourceArtifactId && (
                        <Link
                          href={`/diary/ai?artifact=${item.sourceArtifactId}`}
                          className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-rose-500 transition hover:text-rose-700"
                        >
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          {t("来自 AI 结果")}
                        </Link>
                      )}
                    </div>
                    <form
                      action={updateTimelineItemStatusAction}
                      className="flex flex-col gap-3 sm:flex-row"
                    >
                      <input type="hidden" name="itemId" value={item.id} />
                      <select
                        name="status"
                        defaultValue={item.status}
                        className="rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm text-stone-900 outline-none transition focus:border-rose-300 focus:ring-4 focus:ring-rose-100"
                      >
                        {TIMELINE_STATUSES.map((status) => (
                          <option key={status.value} value={status.value}>
                            {t(status.label)}
                          </option>
                        ))}
                      </select>
                      <button
                        type="submit"
                        className="inline-flex items-center gap-2 rounded-lg border border-stone-200 bg-white px-4 py-2 text-sm font-semibold text-stone-700 shadow-sm transition hover:border-stone-300 hover:bg-stone-50"
                      >
                        <RefreshCw className="h-4 w-4" aria-hidden="true" />
                        {t("更新状态")}
                      </button>
                    </form>
                  </div>

                  {item.description && (
                    <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-stone-600">
                      {item.description}
                    </p>
                  )}
                </div>
              </article>
            ))
          )}
        </section>
      </div>
    </main>
  );
}
