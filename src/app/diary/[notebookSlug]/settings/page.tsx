import { notebookLabel } from "@/features/diary/defaults";
import { getI18n } from "@/lib/i18n-server";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  archiveNotebookAction,
  permanentlyDeleteNotebookAction,
  restoreNotebookAction,
} from "@/features/diary/actions";
import DiaryTopBar from "@/features/diary/components/DiaryTopBar";
import NotebookForm from "@/features/diary/components/NotebookForm";
import { getNotebookBySlug } from "@/features/diary/repository";
import { requireDiaryAuth } from "@/lib/diary-auth";

interface NotebookSettingsPageProps {
  params: Promise<{
    notebookSlug: string;
  }>;
}

export default async function NotebookSettingsPage({
  params,
}: NotebookSettingsPageProps) {
  const { t } = await getI18n();
  await requireDiaryAuth();
  const { notebookSlug } = await params;
  const notebook = getNotebookBySlug(notebookSlug);

  if (!notebook) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-[#fbfaf7] text-stone-900">
      <DiaryTopBar />
      <div className="mx-auto w-full max-w-3xl px-5 py-8">
        <Link
          href={`/diary/${notebook.slug}`}
          className="text-sm font-semibold text-stone-500"
        >
          {t("返回")}{" "}{notebookLabel(t, notebook.slug, "name", notebook.name)}
        </Link>

        <h1 className="mt-5 text-4xl font-bold">{t("日记本设置")}</h1>
        <p className="mt-4 text-base leading-7 text-stone-600">
          {t("修改名称、描述、路径和颜色。路径改动后，旧链接不会自动跳转。")}
        </p>

        <section className="mt-8 rounded-xl border border-stone-200 bg-white p-5">
          <NotebookForm mode="edit" notebook={notebook} />
        </section>

        <section className="mt-8 rounded-xl border border-amber-200 bg-amber-50 p-5">
          <h2 className="text-xl font-bold text-amber-950">{t("归档")}</h2>
          <p className="mt-2 text-sm leading-6 text-amber-800">
            {t("归档后不会显示在首页，内容仍然保留，可以从已归档页面恢复。")}
          </p>
          <form
            action={
              notebook.archivedAt ? restoreNotebookAction : archiveNotebookAction
            }
            className="mt-4"
          >
            <input type="hidden" name="notebookSlug" value={notebook.slug} />
            <button
              type="submit"
              className="rounded-xl border border-amber-300 bg-white px-4 py-2 text-sm font-semibold text-amber-800 transition hover:bg-amber-100"
            >
              {notebook.archivedAt ? t("恢复日记本") : t("归档日记本")}
            </button>
          </form>
        </section>

        <section className="mt-8 rounded-xl border border-rose-200 bg-rose-50 p-5">
          <h2 className="text-xl font-bold text-rose-950">{t("危险区")}</h2>
          <p className="mt-2 text-sm leading-6 text-rose-800">
            {t("永久删除会连同这个日记本里的所有日记一起删除，无法从应用内恢复。")}
          </p>
          <form action={permanentlyDeleteNotebookAction} className="mt-4">
            <input type="hidden" name="notebookSlug" value={notebook.slug} />
            <button
              type="submit"
              className="rounded-xl border border-rose-300 bg-white px-4 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-100"
            >
              {t("永久删除日记本")}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
