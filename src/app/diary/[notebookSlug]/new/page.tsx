import { notebookLabel } from "@/features/diary/defaults";
import { getI18n } from "@/lib/i18n-server";
import Link from "next/link";
import { notFound } from "next/navigation";
import DiaryTopBar from "@/features/diary/components/DiaryTopBar";
import EntryForm from "@/features/diary/components/EntryForm";
import {
  getDiaryUserBySlug,
  getNotebookBySlug,
} from "@/features/diary/repository";
import { getDiaryIdentitySlug, requireDiaryAuth } from "@/lib/diary-auth";

interface NewEntryPageProps {
  params: Promise<{
    notebookSlug: string;
  }>;
}

export default async function NewEntryPage({ params }: NewEntryPageProps) {
  const { t } = await getI18n();
  await requireDiaryAuth();
  const { notebookSlug } = await params;
  const notebook = getNotebookBySlug(notebookSlug);
  const currentUser = getDiaryUserBySlug(await getDiaryIdentitySlug());

  if (!notebook) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-[#fbfaf7] text-stone-900">
      <DiaryTopBar />
      <div className="mx-auto w-full max-w-5xl px-5 py-8">
        <Link
          href={`/diary/${notebook.slug}`}
          className="text-sm font-semibold text-stone-500"
        >
          {t("返回")}{" "}{notebookLabel(t, notebook.slug, "name", notebook.name)}
        </Link>
        <h1 className="mt-5 text-4xl font-bold">{t("新写一篇")}</h1>
        <div className="mt-8">
          <EntryForm
            mode="create"
            notebookSlug={notebook.slug}
            currentUser={currentUser}
          />
        </div>
      </div>
    </main>
  );
}
