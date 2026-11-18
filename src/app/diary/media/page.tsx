import { notebookLabel } from "@/features/diary/defaults";
import { getI18n } from "@/lib/i18n-server";
import Link from "next/link";
import { deleteAttachmentAction } from "@/features/diary/actions";
import DiaryTopBar from "@/features/diary/components/DiaryTopBar";
import { formatDiaryDate } from "@/features/diary/format";
import { listAttachments } from "@/features/diary/repository";
import { requireDiaryAuth } from "@/lib/diary-auth";

function formatBytes(bytes: number) {
  if (bytes <= 0) {
    return "未知大小";
  }

  if (bytes < 1024 * 1024) {
    return `${Math.round(bytes / 1024)} KB`;
  }

  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

interface DiaryMediaPageProps {
  searchParams: Promise<{
    filter?: string;
  }>;
}

export default async function DiaryMediaPage({
  searchParams,
}: DiaryMediaPageProps) {
  const { t, locale } = await getI18n();
  await requireDiaryAuth();
  const { filter } = await searchParams;
  const unlinkedOnly = filter === "unlinked";
  const attachments = listAttachments({ unlinkedOnly });

  return (
    <main className="min-h-screen bg-[#fbfaf7] text-stone-900">
      <DiaryTopBar />
      <div className="mx-auto w-full max-w-6xl px-5 py-8">
        <Link href="/diary" className="text-sm font-semibold text-stone-500">
          {t("返回日记本")}
        </Link>
        <div className="mt-5 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-4xl font-bold">{t("图片附件")}</h1>
            <p className="mt-3 text-base leading-7 text-stone-600">
              {t("上传后的图片会保存在这里。保存日记时，正文里引用到的图片会自动绑定到那篇日记。")}
            </p>
          </div>
          <div className="flex gap-2">
            <Link
              href="/diary/media"
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                !unlinkedOnly
                  ? "bg-stone-900 text-white"
                  : "border border-stone-200 bg-white text-stone-700 hover:border-stone-300 hover:bg-stone-50"
              }`}
            >
              {t("全部")}
            </Link>
            <Link
              href="/diary/media?filter=unlinked"
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                unlinkedOnly
                  ? "bg-stone-900 text-white"
                  : "border border-stone-200 bg-white text-stone-700 hover:border-stone-300 hover:bg-stone-50"
              }`}
            >
              {t("未绑定")}
            </Link>
          </div>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {attachments.length === 0 ? (
            <div className="rounded-xl border border-dashed border-stone-300 bg-white px-5 py-12 text-center text-stone-500 md:col-span-2 xl:col-span-3">
              {t("暂时没有图片。")}
            </div>
          ) : (
            attachments.map((attachment) => (
              <section
                key={attachment.id}
                className="overflow-hidden rounded-xl border border-stone-200 bg-white"
              >
                <div className="flex aspect-[4/3] items-center justify-center bg-stone-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={attachment.url}
                    alt={attachment.caption || attachment.originalName}
                    className="h-full w-full object-contain"
                  />
                </div>
                <div className="space-y-3 p-4">
                  <div>
                    <h2 className="truncate text-base font-bold">
                      {attachment.caption || attachment.originalName || t("图片")}
                    </h2>
                    <p className="mt-1 text-xs text-stone-500">
                      {t(formatBytes(attachment.sizeBytes))}
                      {attachment.width && attachment.height
                        ? ` · ${attachment.width}x${attachment.height}`
                        : ""}
                    </p>
                  </div>

                  {attachment.entryId &&
                  attachment.notebookSlug &&
                  attachment.entryTitle ? (
                    <Link
                      href={`/diary/${attachment.notebookSlug}/entries/${attachment.entryId}`}
                      className="block rounded-lg bg-stone-50 px-3 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-100"
                    >
                      {notebookLabel(t, attachment.notebookSlug, "name", attachment.notebookName ?? "")} · {attachment.entryTitle}
                    </Link>
                  ) : (
                    <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm font-medium text-amber-800">
                      {t("未绑定到日记")}
                    </p>
                  )}

                  <p className="text-xs text-stone-400">
                    {formatDiaryDate(attachment.createdAt, locale)}
                  </p>

                  <form action={deleteAttachmentAction}>
                    <input
                      type="hidden"
                      name="attachmentId"
                      value={attachment.id}
                    />
                    <button
                      type="submit"
                      className="rounded-lg border border-rose-200 bg-white px-3 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-50"
                    >
                      {t("删除图片")}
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
