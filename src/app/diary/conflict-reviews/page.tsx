import { getI18n } from "@/lib/i18n-server";
import Link from "next/link";
import {
  createConflictReviewAction,
  updateConflictReviewStatusAction,
} from "@/features/diary/structured-actions";
import DiaryTopBar from "@/features/diary/components/DiaryTopBar";
import { formatDiaryDate } from "@/features/diary/format";
import { listConflictReviews } from "@/features/diary/repository";
import { requireDiaryAuth } from "@/lib/diary-auth";
import { ArrowLeft, ExternalLink, Plus, RefreshCw, WandSparkles } from "lucide-react";

const REVIEW_STATUSES = [
  { value: "open", label: "待修复" },
  { value: "repaired", label: "已修复" },
] as const;

const STATUS_STYLES: Record<string, string> = {
  open: "bg-amber-50 text-amber-800",
  repaired: "bg-emerald-50 text-emerald-700",
};

function getStatusLabel(value: string) {
  return REVIEW_STATUSES.find((status) => status.value === value)?.label ?? value;
}

interface DiaryConflictReviewsPageProps {
  searchParams: Promise<{
    error?: string;
    imported?: string;
  }>;
}

export default async function DiaryConflictReviewsPage({
  searchParams,
}: DiaryConflictReviewsPageProps) {
  const { t, locale } = await getI18n();
  await requireDiaryAuth();
  const { error, imported } = await searchParams;
  const reviews = listConflictReviews();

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
              Repair
            </p>
            <h1 className="mt-3 text-4xl font-bold">{t("分歧复盘台")}</h1>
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
            {t("已保存 AI 建议到分歧复盘台。")}
          </div>
        )}

        <form
          action={createConflictReviewAction}
          className="mt-8 rounded-xl border border-stone-200 bg-white p-5"
        >
          <label className="block space-y-2">
            <span className="text-sm font-medium text-stone-600">{t("标题")}</span>
            <input
              name="title"
              required
              className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-stone-900 outline-none transition focus:border-rose-300 focus:ring-4 focus:ring-rose-100"
            />
          </label>

          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <label className="space-y-2">
              <span className="text-sm font-medium text-stone-600">{t("事实")}</span>
              <textarea
                name="situation"
                rows={5}
                className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-stone-900 outline-none transition focus:border-rose-300 focus:ring-4 focus:ring-rose-100"
              />
            </label>
            <label className="space-y-2">
              <span className="text-sm font-medium text-stone-600">{t("感受")}</span>
              <textarea
                name="feelings"
                rows={5}
                className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-stone-900 outline-none transition focus:border-rose-300 focus:ring-4 focus:ring-rose-100"
              />
            </label>
            <label className="space-y-2">
              <span className="text-sm font-medium text-stone-600">{t("需要")}</span>
              <textarea
                name="needs"
                rows={5}
                className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-stone-900 outline-none transition focus:border-rose-300 focus:ring-4 focus:ring-rose-100"
              />
            </label>
            <label className="space-y-2">
              <span className="text-sm font-medium text-stone-600">{t("修复动作")}</span>
              <textarea
                name="repairActions"
                rows={5}
                className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-stone-900 outline-none transition focus:border-rose-300 focus:ring-4 focus:ring-rose-100"
              />
            </label>
          </div>

          <label className="mt-4 block space-y-2">
            <span className="text-sm font-medium text-stone-600">{t("下次沟通")}</span>
            <textarea
              name="nextConversation"
              rows={4}
              className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-stone-900 outline-none transition focus:border-rose-300 focus:ring-4 focus:ring-rose-100"
            />
          </label>

          <button
            type="submit"
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-stone-900 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-stone-700"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            {t("保存复盘")}
          </button>
        </form>

        <section className="mt-8 space-y-4">
          {reviews.length === 0 ? (
            <div className="rounded-xl border border-dashed border-stone-300 bg-white px-5 py-12 text-center text-stone-500">
              {t("还没有复盘。")}
            </div>
          ) : (
            reviews.map((review) => (
              <article
                key={review.id}
                className="rounded-xl border border-stone-200 bg-white p-5"
              >
                <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                  <div>
                    <h2 className="text-2xl font-bold">{review.title}</h2>
                    <p className="mt-2 text-sm font-medium text-stone-500">
                      {formatDiaryDate(review.updatedAt, locale)}
                    </p>
                    {review.sourceArtifactId && (
                      <Link
                        href={`/diary/ai?artifact=${review.sourceArtifactId}`}
                        className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-rose-500 transition hover:text-rose-700"
                      >
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        {t("来自 AI 结果")}
                      </Link>
                    )}
                  </div>
                  <span
                    className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${
                      STATUS_STYLES[review.status] ??
                      "bg-stone-100 text-stone-600"
                    }`}
                  >
                    {t(getStatusLabel(review.status))}
                  </span>
                </div>

                <div className="mt-5 grid gap-4 lg:grid-cols-2">
                  {[
                    [t("事实"), review.situation],
                    [t("感受"), review.feelings],
                    [t("需要"), review.needs],
                    [t("修复动作"), review.repairActions],
                    [t("下次沟通"), review.nextConversation],
                  ].map(([label, value]) => (
                    <div
                      key={label}
                      className="border-t border-stone-100 pt-4"
                    >
                      <h3 className="text-sm font-bold text-stone-700">
                        {label}
                      </h3>
                      <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-stone-600">
                        {value || t("未填写")}
                      </p>
                    </div>
                  ))}
                </div>

                <form
                  action={updateConflictReviewStatusAction}
                  className="mt-5 flex flex-col gap-3 sm:flex-row"
                >
                  <input type="hidden" name="reviewId" value={review.id} />
                  <select
                    name="status"
                    defaultValue={review.status}
                    className="rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm text-stone-900 outline-none transition focus:border-rose-300 focus:ring-4 focus:ring-rose-100"
                  >
                    {REVIEW_STATUSES.map((status) => (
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
              </article>
            ))
          )}
        </section>
      </div>
    </main>
  );
}
